import IOption from '../../types/ioption';
import getUniqueIndex from '../../../helpers/get-unique-index';

export function getElementsParsed(elements: Array<IOption | string | number> | undefined, name: string): Array<IOption> {
  return (elements ?? []).map((element: string | number | IOption) => {
    if (typeof element === 'object') {
      return element;
    }
    return {
      name,
      index: getUniqueIndex(),
      label: element?.toString(),
      value: element,
    };
  });
}

export function getElementsFiltered(elements: Array<IOption>, label?: string | null) {
  const labelUpperCase: string | undefined = label?.toString()?.toLocaleUpperCase();
  return elements?.filter((element: IOption) => {
    const labelParsed: string | undefined = element?.label?.toString();
    const labelParsedUppercase: string | undefined = labelParsed?.toLocaleUpperCase();
    if (labelParsed && label) {
      return (labelParsedUppercase?.indexOf(labelUpperCase as string) ?? -1) > -1;
    }
    return true;
  });
}

export function getElementsExactFiltered(elements: Array<IOption>, label?: string | null) {
  const labelUpperCase: string | undefined = label?.toString()?.toLocaleUpperCase();
  return elements?.filter((element: IOption) => {
    const labelParsed: string | undefined = element?.label?.toString();
    const labelParsedUppercase: string | undefined = labelParsed?.toLocaleUpperCase();
    if (labelParsed && label) {
      return labelParsedUppercase === labelUpperCase;
    }
    return true;
  });
}
