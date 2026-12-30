/**
 * Connexion Cloudflare Access, devant la page et devant l'API (même application Access).
 *
 * Session finie : Access répond à l'API par une redirection vers sa page de connexion, que `fetch` voit comme une simple
 * erreur réseau. On demande alors une adresse de notre propre domaine : une redirection y veut dire « se reconnecter ».
 * Recharger la page suffit : le service worker laisse passer les navigations, Access affiche sa page puis ramène ici.
 */
const LAST_KEY = "vault-connexion";
const PAUSE_MS = 60_000;

/** À appeler après une erreur réseau. Rend vrai si la page se recharge pour la connexion ; jamais deux fois par minute. */
export async function reloadIfAccessExpired(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch("/icon.png", { method: "HEAD", redirect: "manual", cache: "no-store" });
    if (res.type !== "opaqueredirect") return false;
    if (Date.now() - Number(sessionStorage.getItem(LAST_KEY) ?? 0) < PAUSE_MS) return false;
    sessionStorage.setItem(LAST_KEY, String(Date.now()));
  } catch {
    return false; // vraie panne de réseau, ou stockage refusé : pas de garde contre une boucle
  }
  window.location.reload();
  return true;
}
