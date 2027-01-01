import { Send } from 'lucide-react'
import { Link } from 'react-router'

export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark">
        <Send size={16} aria-hidden />
      </span>
      <span>
        Roam<span className="brand-accent">Together</span>
      </span>
    </Link>
  )
}
