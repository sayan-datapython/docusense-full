import { FileSearch } from "lucide-react";
export default function Header() {
  return (
    <header className="topbar">
      <a className="brand" href="/">
        <span className="brand-icon"><FileSearch size={22} /></span>
        <span>docu<span className="brand-accent">sense</span></span>
      </a>
      <div className="topbar-right"><span className="status-dot" /> Document workspace</div>
    </header>
  );
}
