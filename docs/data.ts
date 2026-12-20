export interface PackageData {
  /** Package name as in npm, for example, `mantine-extension-template` */
  packageName: string;

  /** Description of the package, displayed below the title in documentation */
  packageDescription: string;

  /** Link to the documentation mdx file, used in "Edit this page button" */
  mdxFileUrl: string;

  /** Link to the repository on GitHub, used in header github icon and in "View source code button" */
  repositoryUrl: string;

  /** Link to the license file */
  licenseUrl?: string;

  /** Information about the author of the package */
  author: {
    /** Package author name, for example, `John Doe` */
    name: string;

    /** Author GitHub username, for example, `rtivital` */
    githubUsername: string;
  };
}

export const PACKAGE_DATA: PackageData = {
  packageName: '@gfazioli/mantine-glass',
  packageDescription:
    "A Mantine surface that bends what is behind it, inspired by Apple's Liquid Glass: a refracting bezel with a colour fringe, a rim light that follows the pointer, a designed frosted fallback, and Glass.Lens for every engine.",
  mdxFileUrl: 'https://github.com/gfazioli/mantine-glass/blob/master/docs/docs.mdx',
  repositoryUrl: 'https://github.com/gfazioli/mantine-glass',
  licenseUrl: 'https://github.com/gfazioli/mantine-glass/blob/master/LICENSE',
  author: {
    name: 'Giovambattista Fazioli',
    githubUsername: 'gfazioli',
  },
};
