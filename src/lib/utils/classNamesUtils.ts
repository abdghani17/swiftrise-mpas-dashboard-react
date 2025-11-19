/**
 * CSS Class Name Utilities
 * Global utilities for CSS class manipulation
 */

/**
 * Combine CSS class names conditionally
 */
export function classNames(...classes: (string | undefined | null | false | 0)[]): string {
    return classes.filter(Boolean).join(" ");
}

/**
 * Combine multiple class arrays/strings
 */
export function combineClasses(...classArrays: (string | string[])[]): string {
    const allClasses: string[] = [];

    classArrays.forEach(item => {
        if (typeof item === "string") {
            allClasses.push(item);
        } else if (Array.isArray(item)) {
            allClasses.push(...item);
        }
    });

    return allClasses.filter(Boolean).join(" ");
}

/**
 * Conditional class application
 */
export function conditionalClass(baseClass: string, condition: boolean, trueClass: string, falseClass?: string): string {
    const classes = [baseClass];

    if (condition) {
        classes.push(trueClass);
    } else if (falseClass) {
        classes.push(falseClass);
    }

    return classes.filter(Boolean).join(" ");
}

export default classNames;
