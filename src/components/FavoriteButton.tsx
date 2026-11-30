import { toggleFavoriteAction } from "@/app/actions";

export function FavoriteButton({ contentId, active }: { contentId: string; active: boolean }) {
  return (
    <form action={toggleFavoriteAction}>
      <input type="hidden" name="contentId" value={contentId} />
      <button className={`btn ${active ? "btn-primary" : "btn-ghost"}`}>{active ? "★ Salvo" : "☆ Salvar"}</button>
    </form>
  );
}
