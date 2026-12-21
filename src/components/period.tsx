import { useFormatter, useTranslations } from "next-intl";

interface Props {
  start: string;
  end: string | null;
  paused?: boolean;
}

/** A range of `YYYY-MM` months. Without an end, it is ongoing, unless it is paused. */
export function Period({ start, end, paused = false }: Props) {
  const t = useTranslations("Period");
  const format = useFormatter();
  const month = (value: string) => (
    <time dateTime={value}>
      {format.dateTime(new Date(`${value}-01T00:00:00Z`), { year: "numeric", month: "short" })}
    </time>
  );
  return (
    <>
      {month(start)}
      {end !== start && <> – {end ? month(end) : t(paused ? "paused" : "present")}</>}
    </>
  );
}
