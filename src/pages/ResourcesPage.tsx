import { resources } from '../content/resources';
import { usePageTitle } from '../lib/usePageTitle';

export default function ResourcesPage() {
  usePageTitle('English Resources — The Thinking Lab');

  return (
    <main id="main" className="page-shell resources-page">
      <header className="page-head wrap resources-head">
        <h1 className="display-lg">English Resources</h1>
        <p className="page-lede">
          Better resources. Better English. Handpicked for curious learners.
        </p>
      </header>

      <section className="wrap resource-section" aria-label="Selected English resources">
        <div className="resource-grid">
          {resources.map((resource) => {
            const isChinese = /[\u4e00-\u9fff]/.test(resource.name);
            // Declare intrinsic size so lazy images reserve space while loading.
            const iconWidth = resource.iconShape === 'book' ? 34 : 36;
            const iconHeight = resource.iconShape === 'book' ? 50 : 36;

            return (
              <a
                className="resource-card"
                href={resource.url}
                key={resource.id}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${resource.name} — ${resource.description} (opens in a new tab)`}
              >
                <span
                  className={`resource-icon${resource.iconShape === 'book' ? ' is-book' : ''}`}
                >
                  <img
                    src={resource.icon}
                    alt=""
                    loading="lazy"
                    width={iconWidth}
                    height={iconHeight}
                  />
                </span>
                <div className="resource-copy">
                  <h2
                    className={`resource-name${isChinese ? ' is-zh' : ''}`}
                    lang={isChinese ? 'zh-Hans' : undefined}
                  >
                    {resource.name}
                  </h2>
                  <p className="resource-description">{resource.description}</p>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
}
