export type ColumnRole =
  | 'category'
  | 'time'
  | 'value'
  | 'series'
  | 'numeric-x'
  | 'numeric-y'
  | 'category-x'
  | 'category-y'
  | 'group'
  | 'target'
  | 'size';

export type ColumnValueType = 'string' | 'number' | 'date';

export interface DatasetColumn {
  key: string;
  label: string;
  role: ColumnRole;
  type: ColumnValueType;
  unit?: string;
}

export type DatasetCellValue = string | number | null;

export type DatasetRow = Record<string, DatasetCellValue>;

export interface TabularDataset {
  id: string;
  title: string;
  description: string;
  columns: DatasetColumn[];
  rows: DatasetRow[];
}

export function getColumnByRole(
  dataset: TabularDataset,
  role: ColumnRole,
): DatasetColumn | undefined {
  return dataset.columns.find((col) => col.role === role);
}

export function requireColumnByRole(
  dataset: TabularDataset,
  role: ColumnRole,
): DatasetColumn {
  const column = getColumnByRole(dataset, role);
  if (!column) {
    throw new Error(
      `Dataset "${dataset.id}" is missing required column role "${role}".`,
    );
  }
  return column;
}

export function validateDatasetRoles(
  dataset: TabularDataset,
  requiredRoles: ColumnRole[],
): void {
  for (const role of requiredRoles) {
    requireColumnByRole(dataset, role);
  }
}
