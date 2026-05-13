import type { MenuGroup } from '../stores/auth';

export type MenuLink = {
  label: string;
  to: string;
};

export const normalizeMenuUrl = (url?: string) => {
  if (!url) return '';
  let value = url;
  if (value.includes('.do')) value = value.replace('.do', '');
  if (!value.startsWith('/')) value = `/${value}`;
  return value;
};

const toMenuLink = (label?: string, url?: string): MenuLink | null => {
  const to = normalizeMenuUrl(url);
  if (!to) return null;
  return {
    label: label || '메뉴',
    to,
  };
};

export const buildMenuLinks = (group: MenuGroup) => {
  const links = (group.nodeList || [])
    .map((child) => toMenuLink(child.mnu_nm, child.mnu_url))
    .filter((child): child is MenuLink => Boolean(child));

  const groupLink = toMenuLink(group.mnu_nm, group.mnu_url);
  if (groupLink && !links.some((link) => link.to === groupLink.to)) {
    links.unshift(groupLink);
  }

  return links;
};

export const collectMenuUrls = (menuList: MenuGroup[]) => {
  const urlSet = new Set<string>();

  for (const group of menuList) {
    for (const link of buildMenuLinks(group)) {
      urlSet.add(link.to);
    }
  }

  return Array.from(urlSet);
};

export const getFirstMenuUrl = (menuList: MenuGroup[]) =>
  collectMenuUrls(menuList).find(Boolean) || '';
