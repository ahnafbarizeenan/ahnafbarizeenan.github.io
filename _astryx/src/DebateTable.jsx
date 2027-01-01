import './styles.js';
import {createRoot} from 'react-dom/client';
import {Link} from '@astryxdesign/core/Link';
import {Table, pixel, proportional, useTableSortable, useTableSortableState} from '@astryxdesign/core/Table';

// The rows are read from the list in index.html, which phones keep showing.
const text = (row, sel) => row.querySelector(sel).textContent.trim().replace(/\s+/g, ' ');
const rows = [...document.querySelectorAll('#debate .record-row')].map((row, id) => ({
  id,
  date: text(row, '.ledger-period'),
  event: text(row, 'h3'),
  team: text(row, '.record-org'),
  result: text(row, '.record-detail'),
  source: text(row, '.record-source'),
  href: row.querySelector('.record-source').href,
}));
const year = row => Number(row.date.match(/\d{4}/)[0]);

const columns = [
  {key: 'date', header: 'Date', width: pixel(128), sortable: true},
  {key: 'event', header: 'Tournament', width: proportional(1), sortable: true,
    renderCell: row => <><strong>{row.event}</strong><span className="debate-team">{row.team}</span></>},
  {key: 'result', header: 'Result', width: proportional(1.5)},
  {key: 'source', header: 'Source', width: pixel(112),
    renderCell: row => <Link href={row.href} target="_blank" rel="noopener noreferrer" aria-label={`${row.source}, ${row.event}`}>{row.source}</Link>},
];

function DebateTable() {
  const {sortedData, sortConfig} = useTableSortableState({data: rows, comparators: {date: (a, b) => year(a) - year(b)}});
  const sortable = useTableSortable(sortConfig);
  return <Table data={sortedData} columns={columns} idKey="id" density="spacious" verticalAlign="top" hasHover plugins={{sortable}} aria-label="Debate results" />;
}

export const mount = el => {
  createRoot(el).render(<DebateTable />);
  document.documentElement.classList.add('has-debate-table');
};
