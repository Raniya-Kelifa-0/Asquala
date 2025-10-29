
export type AppPageProps<T = {}> = {
    params: T;
    searchParams: { [key: string]: string | string[] | undefined };
}; 
