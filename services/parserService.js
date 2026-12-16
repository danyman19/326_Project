import * as chrono from "chrono-node";

export function parseSyllabus(text) {
  const lines = text.split("\n");
  const events = [];

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    const parsed = chrono.parse(line, new Date());
    if (parsed.length === 0) continue;

    const parse = parsed[0];
    const date = parse.start.date();

    let title = line.split(":")[1];
    if (!title) continue;
    title = title.trim();

    events.push({
      day: date.getDate(),
      month: date.getMonth() + 1,
      title,
      description: "",
    });
  }

  return events;
}
