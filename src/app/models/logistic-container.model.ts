export type ContainerType = '20ST' | '40ST' | '40HC' | '20REF' | '40REF' | '45HC';

export interface LogisticContainer {
  name: string;
  translate: string;
  value: string;
  code: ContainerType;
}
