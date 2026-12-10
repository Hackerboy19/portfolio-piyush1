CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  PRIMARY KEY (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own role rows"
  ON public.user_roles FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text,
  display_name text,
  avatar_url text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE public.site_content (
  content_key text PRIMARY KEY,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Portfolio content is publicly readable"
  ON public.site_content FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "Admins can add portfolio content"
  ON public.site_content FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can edit portfolio content"
  ON public.site_content FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can remove portfolio content"
  ON public.site_content FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE OR REPLACE FUNCTION public.handle_auth_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.profiles (user_id, username, display_name)
    VALUES (
      NEW.id,
      NULLIF(lower(split_part(coalesce(NEW.email, ''), '@', 1)), ''),
      coalesce(
        nullif(NEW.raw_user_meta_data ->> 'display_name', ''),
        nullif(NEW.raw_user_meta_data ->> 'full_name', ''),
        nullif(split_part(coalesce(NEW.email, ''), '@', 1), '')
      )
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  IF NEW.email_confirmed_at IS NOT NULL
     AND lower(coalesce(NEW.email, '')) = 'piyush@consumableai.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    DELETE FROM public.user_roles
    WHERE user_id = NEW.id AND role = 'admin';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_auth_user_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_profile_and_admin_role
  AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_profile();

INSERT INTO public.profiles (user_id, username, display_name)
SELECT id, lower(split_part(coalesce(email, ''), '@', 1)), 'Piyush Mishra'
FROM auth.users
WHERE lower(email) = 'piyush@consumableai.com'
  AND email_confirmed_at IS NOT NULL
ON CONFLICT (user_id) DO NOTHING;
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE lower(email) = 'piyush@consumableai.com'
  AND email_confirmed_at IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.site_content (content_key, payload) VALUES
('site_settings', jsonb_build_object(
  'name', 'Piyush Mishra',
  'shortName', 'Piyush',
  'brand', 'Piyush Portfolio',
  'role', 'Creative Developer & Designer',
  'email', 'piyush@consumableai.com',
  'phone', '+91 86966 98841',
  'phoneHref', 'tel:+918696698841',
  'location', 'Jaipur, India',
  'url', 'https://portfolio-piyush1.lovable.app',
  'description', 'Hi, I''m Piyush — a creative developer crafting calm, modern, animated web experiences with care.',
  'ogImage', 'https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/fd138bfb-a393-4af3-bdd4-1ee6108caa20',
  'twitterHandle', '@piyush',
  'resume', jsonb_build_object('url', '/piyush-mishra-resume.pdf', 'label', './download_resume.sh', 'filename', 'piyush-mishra-resume.pdf'),
  'analytics', jsonb_build_object('gtag', true, 'plausible', true, 'dataLayer', true, 'customEvent', true),
  'whatsapp', jsonb_build_object('number', '918696698841', 'defaultMessage', 'Hi Piyush! I''d love to connect about a project.'),
  'socialLinks', jsonb_build_array(
    jsonb_build_object('id', 'github', 'label', 'GitHub', 'href', 'https://github.com/Hackerboy19', 'iconName', 'Github'),
    jsonb_build_object('id', 'linkedin', 'label', 'LinkedIn', 'href', 'https://www.linkedin.com/in/piyush-mishra-3549a114b/', 'iconName', 'Linkedin'),
    jsonb_build_object('id', 'email', 'label', 'Email', 'href', 'mailto:piyush@consumableai.com', 'iconName', 'Mail'),
    jsonb_build_object('id', 'fortexa', 'label', 'Fortexa Tech', 'href', 'https://fortexatech.com/', 'iconName', 'Briefcase', 'show', jsonb_build_array('hero', 'contact', 'footer')),
    jsonb_build_object('id', 'whatsapp', 'label', 'WhatsApp', 'href', 'https://wa.me/918696698841?text=Hi%20Piyush!%20I%27d%20love%20to%20connect%20about%20a%20project.', 'iconName', 'MessageCircle', 'show', jsonb_build_array('hero', 'contact', 'footer'))
  )
)),
('home', jsonb_build_object(
  'seo', jsonb_build_object('title', 'Piyush Mishra — Creative Developer & Designer', 'description', 'Hi, I''m Piyush — a creative developer crafting calm, modern, animated web experiences with care.'),
  'roles', jsonb_build_array('a Frontend Developer.', 'a UI/UX Designer.', 'a Creative Coder.', 'an Anime Lover.'),
  'heroDescription', 'I design and build calm, fast, beautifully animated interfaces — blending modern web tech with a soft anime aesthetic.',
  'highlights', jsonb_build_array(
    jsonb_build_object('title', 'Design Systems', 'desc', 'Reusable, accessible component libraries that scale.'),
    jsonb_build_object('title', 'Web Apps', 'desc', 'Snappy, modern React + TypeScript applications.'),
    jsonb_build_object('title', 'Motion & Polish', 'desc', 'Subtle animation that brings interfaces to life.')
  )
)),
('about', jsonb_build_object(
  'seo', jsonb_build_object('title', 'About — Piyush', 'description', 'Learn about Piyush: my story, values, and what I love to build on the web.'),
  'eyebrow', 'About',
  'heading', 'Hi, I''m Piyush',
  'intro', 'A creative developer with a soft spot for animation, calm UI, and tiny delightful details.',
  'paragraphs', jsonb_build_array(
    'I’ve been designing and building on the web for over five years. My favourite kind of problem sits where engineering meets a feeling — making things both fast and quietly joyful to use.',
    'Outside of work I draw a little, drink a lot of tea, and play through cosy indie games. I believe small details add up to something magical.'
  ),
  'hobbies', jsonb_build_array(
    jsonb_build_object('iconName', 'Pencil', 'title', 'Drawing', 'detail', 'Quick sketches and little visual ideas.'),
    jsonb_build_object('iconName', 'Coffee', 'title', 'Tea', 'detail', 'A quiet cup between creative sessions.'),
    jsonb_build_object('iconName', 'Gamepad2', 'title', 'Cosy indie games', 'detail', 'Gentle worlds, thoughtful stories, and small discoveries.')
  )
)),
('projects', jsonb_build_object(
  'seo', jsonb_build_object('title', 'Projects — Piyush Mishra | Web, SaaS & Design Work', 'description', 'Explore selected projects by Piyush Mishra: e-commerce platforms, AI SaaS products, agency websites, and modern UI/UX concepts built with React and TypeScript.'),
  'heading', 'Selected work',
  'description', 'A small slice of recent things I''ve designed, built, or shipped.',
  'filters', jsonb_build_array('E-Commerce', 'AI & SaaS', 'Agency', 'Spiritual', 'Concepts'),
  'items', jsonb_build_array(
    jsonb_build_object('title', 'Coitonic', 'desc', 'A cutting-edge e-commerce platform tailored for gym enthusiasts, offering high-performance activewear with a seamless UX, secure payments, and a sleek product showcase.', 'tags', jsonb_build_array('E-Commerce', 'Payments', 'UX'), 'category', 'E-Commerce', 'gradient', 'from-rose-200 via-orange-200 to-amber-200', 'emoji', '🏋️', 'live', 'https://coitonic.com/'),
    jsonb_build_object('title', 'Consumable AI', 'desc', 'A robust AI platform that automates SEO/AEO growth, performs target-audience content research, and fixes technical site issues to drive organic marketing success.', 'tags', jsonb_build_array('AI', 'SaaS', 'SEO'), 'category', 'AI & SaaS', 'gradient', 'from-violet-300 via-fuchsia-200 to-pink-200', 'emoji', '🤖', 'live', 'https://www.consumableai.com/'),
    jsonb_build_object('title', 'Fortexatech', 'desc', 'A premium digital agency website showcasing high-impact digital experiences across web development, mobile app engineering, and SEO services.', 'tags', jsonb_build_array('Agency', 'Web', 'Mobile'), 'category', 'Agency', 'gradient', 'from-sky-200 via-cyan-200 to-emerald-200', 'emoji', '🏢', 'live', 'https://fortexatech.com/'),
    jsonb_build_object('title', 'Mahayagya', 'desc', 'A comprehensive digital platform for sacred Vedic events — live streaming of past events, digital donation portals, and a detailed community directory.', 'tags', jsonb_build_array('Streaming', 'Donations', 'Community'), 'category', 'Spiritual', 'gradient', 'from-amber-200 via-rose-200 to-pink-200', 'emoji', '🕉️', 'live', 'http://mahayagya.com/'),
    jsonb_build_object('title', 'Shri Jeen Mata Mandir Trust', 'desc', 'Official portal for the revered Jeen Mata temple in Rajasthan. Integrates room booking, online prasad delivery, live darshan, and aarti participation.', 'tags', jsonb_build_array('Booking', 'Live', 'Temple'), 'category', 'Spiritual', 'gradient', 'from-pink-200 via-rose-200 to-purple-200', 'emoji', '🛕', 'live', 'https://shrijeenmata.org/'),
    jsonb_build_object('title', 'UI/UX Concept Alpha', 'desc', 'A staging environment project demonstrating versatile frontend development skills, responsive design principles, and modern web architecture.', 'tags', jsonb_build_array('Frontend', 'Responsive', 'Concept'), 'category', 'Concepts', 'gradient', 'from-emerald-200 via-teal-200 to-sky-200', 'emoji', '🎨', 'live', 'https://lightslategray-llama-254032.hostingersite.com/'),
    jsonb_build_object('title', 'UI/UX Concept Beta', 'desc', 'A conceptual web application showcasing dynamic layouts, interactive UI components, and seamless staging deployment.', 'tags', jsonb_build_array('UI', 'Interactive', 'Staging'), 'category', 'Concepts', 'gradient', 'from-indigo-200 via-sky-200 to-cyan-200', 'emoji', '✨', 'live', 'https://lightslategray-nightingale-732988.hostingersite.com/')
  )
)),
('services', jsonb_build_object(
  'seo', jsonb_build_object('title', 'Services — Piyush Portfolio', 'description', 'Services by Piyush: web design, frontend engineering, Android & iOS app development, SEO, and digital marketing.'),
  'heading', 'What I can build for you',
  'description', 'Pick what you need — or let''s talk and shape something together.',
  'items', jsonb_build_array(
    jsonb_build_object('iconName', 'Palette', 'title', 'UI / UX Design', 'desc', 'From wireframes to polished, accessible interfaces — designed in Figma, ready to ship.'),
    jsonb_build_object('iconName', 'Code2', 'title', 'Frontend Engineering', 'desc', 'Modern React + TypeScript apps that are fast, typed, and a joy to maintain.'),
    jsonb_build_object('iconName', 'Smartphone', 'title', 'Android & iOS App Development', 'desc', 'Cross-platform mobile apps with native feel — built with React Native and Flutter.'),
    jsonb_build_object('iconName', 'Search', 'title', 'SEO Optimization', 'desc', 'Technical SEO, on-page tuning, and Core Web Vitals work to help you rank and convert.'),
    jsonb_build_object('iconName', 'BarChart3', 'title', 'Digital Marketing', 'desc', 'Performance campaigns, analytics, and content strategy that turn traffic into customers.'),
    jsonb_build_object('iconName', 'Layers', 'title', 'Design Systems', 'desc', 'Reusable component libraries with tokens, theming, and rock-solid accessibility.'),
    jsonb_build_object('iconName', 'Wand2', 'title', 'Motion & Micro-interactions', 'desc', 'Subtle, performant animation that brings personality to every interaction.'),
    jsonb_build_object('iconName', 'Rocket', 'title', 'Performance Audits', 'desc', 'Identify bottlenecks and ship Lighthouse-friendly experiences across devices.'),
    jsonb_build_object('iconName', 'Sparkles', 'title', 'Creative Coding', 'desc', 'Hero animations, generative art, and one-of-a-kind landing experiences.')
  )
)),
('skills', jsonb_build_object(
  'seo', jsonb_build_object('title', 'Skills — Piyush', 'description', 'Piyush''s tech stack and core skills: React, TypeScript, design systems, motion, and more.'),
  'heading', 'My toolkit',
  'description', 'The technologies and disciplines I reach for to ship great work.',
  'items', jsonb_build_array(
    jsonb_build_object('name', 'React & TypeScript', 'level', 95),
    jsonb_build_object('name', 'UI / UX Design', 'level', 88),
    jsonb_build_object('name', 'Tailwind CSS', 'level', 92),
    jsonb_build_object('name', 'Motion & Animation', 'level', 85),
    jsonb_build_object('name', 'Node.js & APIs', 'level', 78),
    jsonb_build_object('name', 'Accessibility', 'level', 82)
  ),
  'stack', jsonb_build_array('React', 'TypeScript', 'Next.js', 'TanStack', 'Tailwind', 'Figma', 'Node.js', 'Vite', 'Zod', 'PostgreSQL', 'Supabase', 'Vercel')
)),
('testimonials', jsonb_build_object(
  'seo', jsonb_build_object('title', 'Testimonials — Piyush', 'description', 'Kind words from teammates and clients Piyush has worked with.'),
  'heading', 'Kind words',
  'description', 'What people I''ve worked with say.',
  'items', jsonb_build_array(
    jsonb_build_object('name', 'Mika S.', 'role', 'Product Lead, Lumen', 'text', 'Piyush shipped a calm, fast UI that our users keep mentioning. Easy to work with and obsessed with the details.', 'avatar', 'M'),
    jsonb_build_object('name', 'Jonas T.', 'role', 'Founder, Cozy Cafe', 'text', 'Beautiful brand site, and it actually loads fast. Sales jumped after launch — couldn''t be happier.', 'avatar', 'J'),
    jsonb_build_object('name', 'Priya K.', 'role', 'Engineering Manager', 'text', 'One of the strongest frontend collaborators I''ve worked with. Thoughtful, kind, and incredibly fast.', 'avatar', 'P'),
    jsonb_build_object('name', 'Ren H.', 'role', 'Designer', 'text', 'Piyush understood the design intent so well that the final build felt better than the mockups.', 'avatar', 'R'),
    jsonb_build_object('name', 'Lina O.', 'role', 'PM, Sora', 'text', 'Animations that finally made the dashboard feel premium. Tiny touches, huge difference.', 'avatar', 'L'),
    jsonb_build_object('name', 'Daniel V.', 'role', 'CTO, Mochi', 'text', 'We hired Piyush for a sprint. Two months later we''re still finding new little delights they added.', 'avatar', 'D')
  )
)),
('contact', jsonb_build_object(
  'seo', jsonb_build_object('title', 'Contact — Piyush Mishra', 'description', 'Get in touch with Piyush for collaborations, freelance projects, or just to say hi.'),
  'heading', 'Let''s build something together',
  'description', 'Got a project, idea, or just want to say hi? Drop a message — I read every one.',
  'quickAnswers', jsonb_build_array(
    jsonb_build_object('question', 'How long does a project take?', 'answer', 'Timing depends on the scope. I’ll share a clear schedule and milestones before work begins.'),
    jsonb_build_object('question', 'What is the process?', 'answer', 'We start with a short conversation, agree the scope and milestones, then design, build, review, and launch.'),
    jsonb_build_object('question', 'Are you available for new projects?', 'answer', 'Yes — I’m currently open to new projects. Share your goals and preferred timing in the form.')
  )
))
ON CONFLICT (content_key) DO NOTHING;