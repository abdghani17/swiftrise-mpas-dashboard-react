export const ENUM_OPTIONS = {
    GROUP: ["Undercarriage", "Ground Engaging Tools", "General Parts"],
    TYPE: ["Assembly", "Part"],
};

export const mapEnumToDropdown = (options: string[]) => options.map(id => ({ value: id, label: id }));
