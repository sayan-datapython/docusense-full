import { Sparkles } from "lucide-react";
export default function Hero() {
  return (
    <section className="hero">
      <div className="eyebrow"><Sparkles size={14} /> DOCUMENT INTELLIGENCE</div>
      <h1>Find the information<br /><span>hidden in your documents.</span></h1>
      <p>Upload a PDF, search for a topic, and jump straight to the page where it appears.</p>
    </section>
  );
}
