import { SITE } from "@config";
import { previewCard } from "./card";

export default () =>
  previewCard({ kind: "site", title: SITE.title, subtitle: SITE.desc });
