import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, LoaderCircle, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_EMAIL, isAdminEmail } from "@/lib/admin-access";
import { supabase } from "@/integrations/supabase/client";
import {
  defaultSiteContent,
  siteContentKeys,
  toJsonObject,
  toJsonValue,
  type JsonValue,
  type SiteContentKey,
  type SiteContentMap,
} from "@/config/site-content";
import {
  getAdminContent,
  saveAdminProfile,
  saveSiteContent,
} from "@/lib/site-content.functions";

type AccessState = "checking" | "signed-out" | "denied" | "allowed";
type PanelSection = SiteContentKey | "profile";

interface ProfileForm {
  username: string;
  display_name: string;
  avatar_url: string;
  preferences: Record<string, JsonValue>;
}

const sectionLabels: Record<SiteContentKey, string> = {
  site_settings: "Site details & contact",
  home: "Home page",
  about: "About page",
  projects: "Projects",
  services: "Services",
  skills: "Skills & tech stack",
  testimonials: "Testimonials",
  contact: "Contact page",
};

const emptyProfile: ProfileForm = {
  username: "",
  display_name: "",
  avatar_url: "",
  preferences: {},
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Portfolio Editor — Piyush Mishra" },
      { name: "description", content: "Private portfolio content editor." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Portfolio Editor — Piyush Mishra" },
      { property: "og:description", content: "Private portfolio content editor." },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [access, setAccess] = useState<AccessState>("checking");
  const [emailSent, setEmailSent] = useState(false);
  const [sendingLink, setSendingLink] = useState(false);
  const [savingSection, setSavingSection] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [selectedSection, setSelectedSection] = useState<PanelSection>("home");
  const [content, setContent] = useState<SiteContentMap>(defaultSiteContent);
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile);
  const readAdminContent = useServerFn(getAdminContent);
  const writeSiteContent = useServerFn(saveSiteContent);
  const writeProfile = useServerFn(saveAdminProfile);
  const router = useRouter();

  const loadAdminData = useCallback(async () => {
    setAccess("checking");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setAccess("signed-out");
      return;
    }
    if (!isAdminEmail(userData.user.email)) {
      setAccess("denied");
      return;
    }

    try {
      const result = await readAdminContent();
      setContent(result.content);
      setProfile({
        username: result.profile?.username ?? "",
        display_name: result.profile?.display_name ?? "",
        avatar_url: result.profile?.avatar_url ?? "",
        preferences: toJsonObject(result.profile?.preferences),
      });
      setAccess("allowed");
    } catch {
      setAccess("denied");
    }
  }, [readAdminContent]);

  useEffect(() => {
    let active = true;
    const check = async () => {
      await loadAdminData();
      if (!active) return;
    };
    void check();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAccess("signed-out");
        setEmailSent(false);
        return;
      }
      window.setTimeout(() => {
        if (active) void loadAdminData();
      }, 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [loadAdminData]);

  const sendSignInLink = async () => {
    setSendingLink(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: ADMIN_EMAIL,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/admin`,
      },
    });
    setSendingLink(false);
    if (error) {
      toast.error("Could not send the sign-in link", { description: error.message });
      return;
    }
    setEmailSent(true);
    toast.success("Check your email", { description: `A sign-in link was sent to ${ADMIN_EMAIL}.` });
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) toast.error("Could not sign out", { description: error.message });
    setAccess("signed-out");
  };

  const saveSection = async () => {
    if (selectedSection === "profile") return;
    setSavingSection(true);
    try {
      await writeSiteContent({
        data: { key: selectedSection, payload: toJsonObject(content[selectedSection]) },
      });
      toast.success(`${sectionLabels[selectedSection]} saved`);
      await router.invalidate();
    } catch (error) {
      toast.error("Could not save this section", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setSavingSection(false);
    }
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await writeProfile({ data: profile });
      toast.success("Private profile saved");
    } catch (error) {
      toast.error("Could not save the private profile", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (access === "checking") {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-6xl items-center justify-center px-4">
        <LoaderCircle className="h-6 w-6 animate-spin text-primary" aria-label="Checking editor access" />
      </div>
    );
  }

  if (access === "signed-out") {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4 py-16">
        <Link to="/" className="mb-8 inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to portfolio
        </Link>
        <section className="rounded-2xl glass p-7 shadow-soft sm:p-9">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <Save className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold">Portfolio editor</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with the private link sent to <strong className="text-foreground">{ADMIN_EMAIL}</strong>.
          </p>
          {emailSent && (
            <p className="mt-4 rounded-lg bg-primary/10 px-4 py-3 text-sm text-foreground">
              The link is on its way. Open it on this device to continue.
            </p>
          )}
          <Button type="button" className="mt-6 w-full" onClick={sendSignInLink} disabled={sendingLink}>
            {sendingLink ? <LoaderCircle className="animate-spin" /> : <Check aria-hidden="true" />}
            {sendingLink ? "Sending link…" : emailSent ? "Send another link" : "Send sign-in link"}
          </Button>
        </section>
      </main>
    );
  }

  if (access === "denied") {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4 py-16">
        <section className="rounded-2xl glass p-7 shadow-soft sm:p-9">
          <h1 className="font-display text-2xl font-bold">Editor access unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Only the verified portfolio owner can make changes here.
          </p>
          <Button type="button" variant="outline" className="mt-6" onClick={signOut}>
            <LogOut aria-hidden="true" /> Sign out
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> View portfolio
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Portfolio editor</h1>
          <p className="mt-2 text-sm text-muted-foreground">Signed in as {ADMIN_EMAIL}</p>
        </div>
        <Button type="button" variant="outline" onClick={signOut}>
          <LogOut aria-hidden="true" /> Sign out
        </Button>
      </header>

      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible" aria-label="Editable sections">
          {siteContentKeys.map((key) => (
            <Button
              key={key}
              type="button"
              variant={selectedSection === key ? "default" : "outline"}
              className="shrink-0 justify-start lg:w-full"
              onClick={() => setSelectedSection(key)}
            >
              {sectionLabels[key]}
            </Button>
          ))}
          <Button
            type="button"
            variant={selectedSection === "profile" ? "secondary" : "ghost"}
            className="shrink-0 justify-start lg:w-full"
            onClick={() => setSelectedSection("profile")}
          >
            Private profile
          </Button>
        </nav>

        <section className="min-w-0">
          {selectedSection === "profile" ? (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Account</p>
                  <h2 className="mt-1 font-display text-2xl font-semibold">Private profile</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Only your signed-in account can read or update these details.</p>
                </div>
                <Button type="button" onClick={saveProfile} disabled={savingProfile}>
                  {savingProfile ? <LoaderCircle className="animate-spin" /> : <Save aria-hidden="true" />}
                  Save profile
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">
                  Username
                  <Input value={profile.username} onChange={(event) => setProfile({ ...profile, username: event.target.value })} />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Display name
                  <Input value={profile.display_name} onChange={(event) => setProfile({ ...profile, display_name: event.target.value })} />
                </label>
                <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                  Avatar image address
                  <Input value={profile.avatar_url} onChange={(event) => setProfile({ ...profile, avatar_url: event.target.value })} />
                </label>
              </div>
              <div className="mt-6">
              <JsonValueEditor
                  label="Preferences"
                  value={profile.preferences}
                  template={{}}
                  onChange={(value) => {
                    if (isJsonObject(value)) setProfile({ ...profile, preferences: value });
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Content</p>
                  <h2 className="mt-1 font-display text-2xl font-semibold">{sectionLabels[selectedSection]}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Changes appear on the public portfolio after saving.</p>
                </div>
                <Button type="button" onClick={saveSection} disabled={savingSection}>
                  {savingSection ? <LoaderCircle className="animate-spin" /> : <Save aria-hidden="true" />}
                  Save section
                </Button>
              </div>
              <JsonValueEditor
                label={sectionLabels[selectedSection]}
                value={toJsonValue(content[selectedSection])}
                template={toJsonValue(defaultSiteContent[selectedSection])}
                onChange={(value) => setContent({ ...content, [selectedSection]: value } as SiteContentMap)}
              />
              <div className="mt-6 flex justify-end">
                <Button type="button" onClick={saveSection} disabled={savingSection}>
                  {savingSection ? <LoaderCircle className="animate-spin" /> : <Save aria-hidden="true" />}
                  Save section
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function JsonValueEditor({
  label,
  value,
  template,
  onChange,
}: {
  label: string;
  value: JsonValue;
  template: JsonValue;
  onChange: (value: JsonValue) => void;
}) {
  if (Array.isArray(value)) {
    const templateItem = Array.isArray(template) ? template[0] : undefined;
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold">{formatLabel(label)}</h3>
          <span className="text-xs text-muted-foreground">{value.length}</span>
        </div>
        {value.map((item, index) => {
          const itemTitle = isJsonObject(item) ? getItemTitle(item) : "";
          const itemLabel = itemTitle || `${formatLabel(label)} ${index + 1}`;
          return (
            <div key={`${label}-${index}`} className="flex min-w-0 items-start gap-2">
              {isJsonObject(item) ? (
                <details className="min-w-0 flex-1 rounded-xl border border-border/70 bg-background/40 p-3">
                  <summary className="cursor-pointer text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {itemLabel}
                  </summary>
                  <div className="mt-4">
                    <JsonValueEditor
                      label={itemLabel}
                      value={item}
                      template={isJsonObject(templateItem) ? templateItem : item}
                      onChange={(nextItem) => {
                        const next = [...value];
                        next[index] = nextItem;
                        onChange(next);
                      }}
                    />
                  </div>
                </details>
              ) : (
                <div className="min-w-0 flex-1">
                  <JsonValueEditor
                    label={itemLabel}
                    value={item}
                    template={templateItem ?? ""}
                    onChange={(nextItem) => {
                      const next = [...value];
                      next[index] = nextItem;
                      onChange(next);
                    }}
                  />
                </div>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title={`Remove ${itemLabel}`}
                aria-label={`Remove ${itemLabel}`}
                onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...value, templateItem === undefined ? "" : blankValue(templateItem)])}
        >
          <Plus aria-hidden="true" /> Add item
        </Button>
      </section>
    );
  }

  if (isJsonObject(value)) {
    const templateObject = isJsonObject(template) ? template : {};
    return (
      <div className="space-y-4">
        {Object.entries(value).map(([key, childValue]) => (
          <JsonValueEditor
            key={key}
            label={key}
            value={childValue}
            template={templateObject[key] ?? ""}
            onChange={(nextValue) => onChange({ ...value, [key]: nextValue })}
          />
        ))}
      </div>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center justify-between gap-4 rounded-lg border border-border/70 px-3 py-2.5 text-sm">
        {formatLabel(label)}
        <Switch checked={value} onCheckedChange={onChange} aria-label={formatLabel(label)} />
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block space-y-1.5 text-sm font-medium">
        {formatLabel(label)}
        <Input
          type="number"
          value={value}
          min={label.toLowerCase().includes("level") ? 0 : undefined}
          max={label.toLowerCase().includes("level") ? 100 : undefined}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </label>
    );
  }

  const text = typeof value === "string" ? value : String(value ?? "");
  const isLong = text.length > 120 || /description|detail|message|answer|text|desc/i.test(label);
  return (
    <label className="block min-w-0 space-y-1.5 text-sm font-medium">
      {formatLabel(label)}
      {isLong ? (
        <Textarea rows={3} value={String(text)} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <Input value={String(text)} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function isJsonObject(value: JsonValue | undefined): value is Record<string, JsonValue> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getItemTitle(value: Record<string, JsonValue>): string {
  for (const key of ["title", "name", "question", "label"]) {
    const candidate = value[key];
    if (typeof candidate === "string" && candidate.trim()) return candidate;
  }
  return "";
}

function blankValue(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return [];
  if (isJsonObject(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, blankValue(item)]));
  }
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (value === null) return null;
  return "";
}

function formatLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^\w/, (letter) => letter.toUpperCase());
}