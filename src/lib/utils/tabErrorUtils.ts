import { FieldErrors } from "react-hook-form";

export const findTabWithError = (errors: FieldErrors, tabFields: Record<string, string[]>, defaultTab: string = "part"): string => {
    const errorKeys = Object.keys(errors);

    for (const [tabKey, fields] of Object.entries(tabFields)) {
        if (errorKeys.some(errorKey => fields.some(field => errorKey.startsWith(field)))) {
            return tabKey;
        }
    }

    return defaultTab;
};
