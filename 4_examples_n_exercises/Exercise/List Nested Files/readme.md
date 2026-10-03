
# Readdir
## Dirent Class

In Node.js, a Dirent (short for "Directory Entry") is a built-in class within the file system (fs) module that represents a single entry in a directory.
		
 When you read a directory, an entry could be a file, a subdirectory, a symbolic link, a socket, or a device file.

A Dirent object tells you both the name of that item and what type of file it is without needing to perform a separate, slow file-status check (fs.stat	).
		
To get Dirent objects instead, you must pass the { withFileTypes: true } while doing  readdir

### Key Properties & Methods

Every Dirent instance exposes basic identifiers and helper methods to determine the exact type of entry:

- dirent.name: The string filename or directory name.

- dirent.parentPath
: The absolute path string of the directory where the entry resides.

- dirent.isFile(): Returns true if the entry is a standard file.

- dirent.isDirectory(): Returns true if the entry is a directory.

- dirent.isSymbolicLink(): Returns true if the entry is a shortcut or symbolic link.

- dirent.isFIFO() / dirent.isSocket(): Returns true if the entry is a system pipe or socket.


Why Use Dirent?

Performance Boost: Checking if an entry is a file or a folder using standard methods requires Node.js to ask the Operating System for full metadata (fs.stat), which is a slow I/O task. Dirent gets the file type directly from the directory scanning process, making recursive operations much faster