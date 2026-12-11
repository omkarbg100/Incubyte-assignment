import { Link } from 'react-router-dom';

export default function NotFound() {
  return <main className="empty-state page-shell"><span className="eyebrow">404</span><h1>That page isn’t here.</h1><p>The event or page you are looking for may have moved.</p><Link className="button button-primary" to="/">Back to events</Link></main>;
}
