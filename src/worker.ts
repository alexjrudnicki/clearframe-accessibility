import { analyzeText } from "./engine";
self.onmessage = ({ data }: { data: string[] }) =>
  self.postMessage(data.map((t) => analyzeText(t)));
