import {
  FaFileCode,
  FaFileCsv,
  FaFileExcel,
  FaFileImage,
  FaFileLines,
  FaFilePdf,
  FaFilePowerpoint,
  FaFileWord,
  FaFileZipper,
} from 'react-icons/fa6';

/** The icon (and its colour) for a file format, e.g. a PDF or a CSV. */
export const getFileIcon = (value: string) => {
  if (!value) {
    return { icon: null, color: null };
  }

  // Office MIME types first. The Office Open XML ones
  // (application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, …)
  // contain "xml", which would give them the code icon below, and Excel's and
  // PowerPoint's also contain "doc". The legacy ones (application/vnd.ms-excel,
  // application/msword, …) contain none of the extensions matched below.
  const format = value.toLowerCase();
  const has = (...parts: string[]) => parts.some(part => format.includes(part));
  if (has('spreadsheetml', 'ms-excel')) {
    return { icon: FaFileExcel, color: 'green.500' };
  }
  if (has('presentationml', 'ms-powerpoint')) {
    return { icon: FaFilePowerpoint, color: 'orange.500' };
  }
  if (has('wordprocessingml', 'msword')) {
    return { icon: FaFileWord, color: 'blue.500' };
  }

  let icon = null;
  let color = 'inherit';

  // Add icon for different file formats
  if (
    value.toLowerCase().includes('xml') ||
    value.toLowerCase().includes('html')
  ) {
    // Code file extensions
    icon = FaFileCode;
  } else if (
    value.toLowerCase().includes('zip') ||
    value.toLowerCase().includes('tar') ||
    value.toLowerCase().includes('7z') ||
    value.toLowerCase().includes('gzip')
  ) {
    // Archived file extensions
    icon = FaFileZipper;
  } else if (
    value.toLowerCase().includes('png') ||
    value.toLowerCase().includes('jpeg') ||
    value.toLowerCase().includes('svg')
  ) {
    // Image file extensions
    icon = FaFileImage;
  } else if (
    // Excel file extensions
    value.toLowerCase().includes('xls') ||
    value.toLowerCase().includes('xlsx')
  ) {
    icon = FaFileExcel;
    color = 'green.500';
  } else if (
    value.toLowerCase().includes('csv') ||
    value.toLowerCase().includes('text/csv')
  ) {
    icon = FaFileCsv;
    color = 'green.600';
  } else if (
    value.toLowerCase().includes('doc') ||
    value.toLowerCase().includes('docx')
  ) {
    icon = FaFileWord;
    color = 'blue.500';
  } else if (
    value.toLowerCase().includes('ppt') ||
    value.toLowerCase().includes('pptx')
  ) {
    icon = FaFilePowerpoint;
    color = 'orange.500';
  } else if (value.toLowerCase().includes('pdf')) {
    icon = FaFilePdf;
    color = 'red.500';
  } else if (value.toLowerCase().includes('txt')) {
    icon = FaFileLines;
    color = 'gray.600';
  }
  return { icon, color };
};
