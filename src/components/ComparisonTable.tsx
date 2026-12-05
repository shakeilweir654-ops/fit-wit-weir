import { COMPARISON_ROWS, PLANS } from "../data/plans";
import styles from "./ComparisonTable.module.css";

export function ComparisonTable() {
  return (
    <section className="band pt-0">
      <div className="wrap">
        <h3 className="text-[22px]">Compare plans side by side</h3>
        <div className="overflow-x-auto">
          <table className={styles.table}>
            <thead>
              <tr>
                <th>What you get</th>
                {PLANS.map((p) => (
                  <th key={p.id} className={p.popular ? styles.highlight : undefined}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  {row.values.map((value, i) => (
                    <td
                      key={PLANS[i].id}
                      data-label={PLANS[i].name}
                      className={PLANS[i].popular ? styles.highlight : undefined}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
