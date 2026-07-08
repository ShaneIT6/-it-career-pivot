export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  createdTime?: string;
}

export interface FolderNode {
  id: string;
  name: string;
  files: DriveFile[];
}

// Find a folder under an optional parent
export async function findFolder(token: string, name: string, parentId?: string): Promise<string | null> {
  let query = `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  if (parentId) {
    query += ` and '${parentId}' in parents`;
  }
  
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (!res.ok) {
    throw new Error(`Failed to query folder: ${res.statusText}`);
  }
  
  const data = await res.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }
  return null;
}

// Create a folder under an optional parent
export async function createFolder(token: string, name: string, parentId?: string): Promise<string> {
  const metadata: any = {
    name,
    mimeType: 'application/vnd.google-apps.folder'
  };
  
  if (parentId) {
    metadata.parents = [parentId];
  }
  
  const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });
  
  if (!res.ok) {
    throw new Error(`Failed to create folder ${name}: ${res.statusText}`);
  }
  
  const data = await res.json();
  return data.id;
}

// Ensure complete folder structure and return all node folder IDs
export async function setupFolderStructure(token: string, onProgress?: (msg: string) => void): Promise<{ rootId: string; subfolders: Record<string, string> }> {
  const rootFolderName = 'IT Career Pivot';
  const subFolders = [
    '01_CV_and_LinkedIn',
    '02_Certificates',
    '03_IT_Support_Notes',
    '04_Python_Projects',
    '05_SQL_Projects',
    '06_GitHub_Projects',
    '07_Applications',
    '08_Interview_Prep'
  ];

  onProgress?.('Checking if root folder exists...');
  let rootId = await findFolder(token, rootFolderName);
  if (!rootId) {
    onProgress?.('Creating root folder "IT Career Pivot"...');
    rootId = await createFolder(token, rootFolderName);
  } else {
    onProgress?.('Root folder exists. Synced!');
  }

  const subfolderIds: Record<string, string> = {};
  for (const name of subFolders) {
    onProgress?.(`Verifying folder "${name}"...`);
    let folderId = await findFolder(token, name, rootId);
    if (!folderId) {
      onProgress?.(`Creating subfolder "${name}"...`);
      folderId = await createFolder(token, name, rootId);
    }
    subfolderIds[name] = folderId;
  }

  onProgress?.('Folder structure is fully established!');
  return { rootId, subfolders: subfolderIds };
}

// Create a Google Doc under a parent folder and populate its content
export async function createGoogleDoc(token: string, name: string, content: string, parentId: string): Promise<string> {
  // 1. Create file in Drive
  const metadata = {
    name,
    mimeType: 'application/vnd.google-apps.document',
    parents: [parentId]
  };

  const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });

  if (!res.ok) {
    throw new Error(`Failed to create Google Doc file: ${res.statusText}`);
  }

  const { id: docId } = await res.json();

  // 2. Insert content into the Doc via Google Docs API
  const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${docId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            text: content,
            location: { index: 1 }
          }
        }
      ]
    })
  });

  if (!updateRes.ok) {
    console.error('Failed to populate Google Doc contents:', updateRes.statusText);
    // Even if updates fail, the document itself has been created.
  }

  return docId;
}

// Fetch all files in a specific folder
export async function listFolderFiles(token: string, folderId: string): Promise<DriveFile[]> {
  const query = `'${folderId}' in parents and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,webViewLink,createdTime)&orderBy=name`;
  
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (!res.ok) {
    throw new Error(`Failed to list files: ${res.statusText}`);
  }
  
  const data = await res.json();
  return data.files || [];
}

// Get entire tree structure for preview
export async function getFullWorkspaceTree(token: string, rootId: string, subfolders: Record<string, string>): Promise<FolderNode[]> {
  const nodes: FolderNode[] = [];
  
  for (const [name, id] of Object.entries(subfolders)) {
    try {
      const files = await listFolderFiles(token, id);
      nodes.push({ id, name, files });
    } catch (e) {
      console.error(`Error loading folder ${name}:`, e);
      nodes.push({ id, name, files: [] });
    }
  }
  
  return nodes;
}

// Delete a file in Google Drive (must warn user first)
export async function deleteDriveFile(token: string, fileId: string): Promise<void> {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (!res.ok) {
    throw new Error(`Failed to delete file: ${res.statusText}`);
  }
}
