import type { ReactNode } from 'react';

export type FC<T extends object = object> = (props: T) => ReactNode;
