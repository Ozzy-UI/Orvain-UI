import styles from '@orvain/styles/components/ChartFrame/ChartFrame.module.css';

export interface ChartDataTableProps {
  id?: string;
  /** Table caption (the chart summary). */
  caption: string;
  /** Column headers; the first one heads the row labels. */
  headers: string[];
  /** One row per data point: row label, then one cell per series. */
  rows: (string | number)[][];
}

/** Visually hidden table of a chart's data, referenced by `aria-describedby`. */
export function ChartDataTable({ id, caption, headers, rows }: ChartDataTableProps) {
  return (
    <table id={id} className={styles.srOnly}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={`${h}-${i}`} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={`${String(row[0])}-${r}`}>
            {row.map((cell, c) =>
              c === 0 ? (
                <th key={c} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={c}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
