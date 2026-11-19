import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import usePageTitle from '../hooks/usePageTitle';
import { MENU_FALLBACK } from '../data/hotel';
import Icon from '../components/ui/Icon';
import { LoadingBlock } from '../components/ui/Loader';
import Reveal from '../components/ui/Reveal';
import Plaque from '../components/ui/Plaque';
import { formatMoney } from '../utils/format';

const CATEGORY_ORDER = [
  ['appetizers', 'To begin'],
  ['main-course', 'From the fire'],
  ['bbq', 'Charcoal'],
  ['rice', 'Rice & pulao'],
  ['pakistani-specials', 'House specials'],
  ['desserts', 'Sweet'],
  ['beverages', 'Tea & drinks'],
];

const CATEGORY_LABELS = Object.fromEntries(CATEGORY_ORDER);

export default function Restaurant() {
  usePageTitle('The kitchen');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;

    API.get('/menu')
      .then(({ data }) => {
        if (!cancelled) setItems(data.data || []);
      })
      .catch(() => {
        if (!cancelled) {
          setItems(MENU_FALLBACK);
          setOffline(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const sections = CATEGORY_ORDER.map(([key, label]) => ({
    key,
    label,
    dishes: items.filter((item) => item.category === key),
  })).filter((section) => section.dishes.length);

  return (
    <>
      <header className="page-head">
        <div className="shell page-head__inner">
          <div>
            <p className="eyebrow">The kitchen · open 7:00 – 23:00</p>
            <h1>What the valley gives, cooked plainly.</h1>
            <p className="lead page-head__lead">
              Produce from Shangla farms, lamb from the hills, apricots in June, maize in August
              and walnuts through the winter. Tea is poured all day.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="mono">Signature dish</span>
            <strong>Kabuli Pulao</strong>
          </div>
        </div>
      </header>

      {sections.length > 0 && (
        <nav className="category-nav" aria-label="Menu sections">
          <div className="shell category-nav__inner">
            {sections.map((section) => (
              <a key={section.key} href={`#menu-${section.key}`}>
                {section.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      <section className="section">
        <div className="shell">
          {offline && !loading && (
            <div className="notice" role="status" style={{ marginBottom: '1.5rem' }}>
              <Icon name="info" />
              <span>Live menu data is unavailable. Showing the menu saved with the site.</span>
            </div>
          )}
          {loading ? (
            <LoadingBlock label="Laying the table" />
          ) : sections.length === 0 ? (
            <p className="ink-muted">The menu is being updated. Call the desk and we will tell you what is cooking.</p>
          ) : (
            <div className="menu-layout">
              <aside className="menu-layout__aside">
                <p className="eyebrow">Note from the kitchen</p>
                <h2>Cooked for the house, not for a photograph.</h2>
                <p>
                  Breakfast comes with the room: eggs, paratha, honey from the hills, and tea
                  strong enough to wake the valley. Lunch and dinner are ordered from this card.
                </p>
                <p>
                  Give the kitchen forty minutes for anything from the charcoal grill. We cook it
                  when you order it, not before.
                </p>
                <div className="special-note">
                  <h3>Dietary needs</h3>
                  <p>
                    Tell the desk about allergies when you book. Vegetarian dishes are marked with
                    a leaf; most curries can be cooked without meat stock on request.
                  </p>
                </div>
                <Link to="/contact?type=restaurant" className="btn btn--pine" style={{ marginTop: '1.25rem' }}>
                  Ask about a table <Icon name="arrowRight" />
                </Link>
                <Plaque />
              </aside>

              <div>
                {sections.map((section, index) => (
                  <Reveal key={section.key} className="menu-section" id={`menu-${section.key}`}>
                    <div className="menu-section__head">
                      <h2>{section.label}</h2>
                      <span className="menu-section__count">
                        {String(index + 1).padStart(2, '0')} · {section.dishes.length} dishes
                      </span>
                    </div>
                    <div className="menu-columns">
                      {section.dishes.map((dish) => (
                        <div className="dish" key={dish._id}>
                          <span className="dish__name">
                            {dish.name}
                            {dish.isSignature && <span className="dish__flag">Signature</span>}
                          </span>
                          <span className="dish__price">{formatMoney(dish.price)}</span>
                          {dish.description && <span className="dish__desc">{dish.description}</span>}
                        </div>
                      ))}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section section--tight" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="shell split">
          <div>
            <p className="eyebrow">Stay for dinner</p>
            <h2 className="display-3">Rooms come with breakfast. Dinners come with the view.</h2>
          </div>
          <div className="cluster">
            <Link to="/booking" className="btn btn--signal">
              Book a stay <Icon name="arrowRight" />
            </Link>
            <Link to="/rooms" className="btn btn--ghost">
              See the rooms
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
