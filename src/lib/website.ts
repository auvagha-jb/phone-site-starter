/** Another website opens in a new tab, so this one stays open. Addresses such as mailto and tel do not. */
export const newTab = (href: string) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})
