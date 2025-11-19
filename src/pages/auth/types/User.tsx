export type User = {
    id: number;
    name: string;
    email: string;
    is_administrator: number;
    force_password_change: number;
    department_name?: string;
    mpa_entity_id?: number;
    mpa_entity_name?: string;
    mpa_entity_alias?: string;
    mpa_entity_is_main?: number;
    access_level_id?: number;
    level?: number;
    is_assigned_only?: number;
    role?: string;
    access?: {
        [key: string]: string[];
    };
};
