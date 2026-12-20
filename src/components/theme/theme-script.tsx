import { THEME_STORAGE_KEY } from "@/lib/theme";
import type { PublicThemeDefault } from "@/lib/env";

export function ThemeScript({
  defaultPublicTheme = null,
  nonce,
}: {
  nonce?: string;
  defaultPublicTheme?: PublicThemeDefault | null;
}) {
  const script = `(function(){
    var config=document.currentScript;
    var theme=location.pathname.indexOf("/admin")!==0 && config.dataset.defaultTheme==="dark"?"dark":"light";
    try {
      var stored=localStorage.getItem(config.dataset.storageKey);
      if(stored==="dark"||stored==="light") theme=stored;
    } catch {}
    document.documentElement.setAttribute("data-theme",theme);
    document.documentElement.style.colorScheme=theme;
  })();`;

  return <script nonce={nonce} data-default-theme={defaultPublicTheme ?? undefined} data-storage-key={THEME_STORAGE_KEY} dangerouslySetInnerHTML={{ __html: script }} />;
}
