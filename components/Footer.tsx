import { planView } from "@/lib/hull";
import { site } from "@/content/site";

// The same hull as the hero, seen from above.
const plan = planView(1000);

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <svg
          className="footer__plan"
          viewBox={`-10 -10 1020 ${plan.height + 20}`}
          aria-hidden="true"
          focusable="false"
        >
          <path className="plan-fine" d={plan.lines + plan.stations + plan.centerline} />
          <path className="plan-hull" d={plan.outline} />
        </svg>
        <div className="footer__row">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
