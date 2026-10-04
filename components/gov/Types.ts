export type GovItemType =
  | 'bill'
  | 'debate'
  | 'division'
  | 'question'
  | 'press_release'
  | 'cabinet';

export type GovItem = {
  id: string;
  source: 'oireachtas' | 'govie';
  type: GovItemType;
  title: string;
  url: string;
  date: string;
  chamber: string | null;
  department: string | null;
  summary: string | null;
  slug: string | null;
  content: string | null;
};

export type SourceStatus = {
  status: 'ok' | 'error';
  count: number;
  error?: string;
  note?: string;
};

export type GovDay = {
  date: string;
  generatedAt: string;
  sources: {
    oireachtas: SourceStatus;
    govie: SourceStatus;
  };
  items: GovItem[];
};

export type GovIndex = {
  dates: string[];
};
