import { Link } from 'react-router-dom';
import StatePanel from '../components/StatePanel.jsx';

export default function NotFoundPage() {
  return (
    <StatePanel
      icon="🧭"
      title="Page not found"
      message="The page you are looking for doesn't exist."
      action={
        <Link to="/" className="btn btn-primary">
          Go to homepage
        </Link>
      }
    />
  );
}
