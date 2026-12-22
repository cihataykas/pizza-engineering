export interface Folder {
  name: 'shop' | 'photos' | 'menus' | 'old'
  files: number
  folders: Folder[]
}

/** The shop's computer: folders inside folders. */
export const shop: Folder = {
  name: 'shop', files: 1, folders: [
    { name: 'photos', files: 3, folders: [] },
    { name: 'menus', files: 2, folders: [
      { name: 'old', files: 4, folders: [] },
    ] },
  ],
}

/** Count the files here, then ask every folder inside to do the same. */
export const countFiles = (folder: Folder): number =>
  folder.files + folder.folders.reduce((sum, inside) => sum + countFiles(inside), 0)

/** A gift box, with maybe another one inside. */
export interface Box { inside?: Box }
export const gift: Box = { inside: { inside: { inside: {} } } }

export const countBoxes = (box: Box): number => (box.inside ? 1 + countBoxes(box.inside) : 1)
