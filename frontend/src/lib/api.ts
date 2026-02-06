const API_BASE = "http://localhost:8000/api";

export async function fetcher(url: string) {
  const res = await fetch(`${API_BASE}${url}`);
  if (!res.ok) throw new Error("API Error");
  return res.json();
}

export async function postCommand(command: string) {
  const res = await fetch(`${API_BASE}/${command}`, { method: "POST" });
  return res.json();
}
