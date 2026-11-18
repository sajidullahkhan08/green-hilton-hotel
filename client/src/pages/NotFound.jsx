import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';
import Icon from '../components/ui/Icon';
import TopoField from '../components/ui/TopoField';

export default function NotFound() {
  usePageTitle('Off the path');

  return (
    <section className="notfound">
      <div className="topofield notfound__topo" aria-hidden="true">
        <TopoField rings={9} />
      </div>
      <div className="shell notfound__inner">
        <p className="notfound__code">404 · Off the path</p>
        <h1>This trail ends at the fence.</h1>
        <p>
          The page you asked for is not part of the house. The ridge is still where you left it —
          use one of the paths below.
        </p>
        <div className="notfound__actions">
          <Link to="/" className="btn btn--signal">
            Back to the house <Icon name="arrowRight" />
          </Link>
          <Link to="/rooms" className="btn btn--ghost">
            See the rooms
          </Link>
          <Link to="/contact" className="btn btn--quiet">
            Ask the desk
          </Link>
        </div>
      </div>
    </section>
  );
}
