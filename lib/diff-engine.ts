import { DiffDetail, EventDiffJson, EventType } from './types';

export interface DiffResult {
  hasChange: boolean;
  classifiedType: EventType | 'no_change';
  brokenFields: string[];
  healedFields: string[];
  modifiedFields: string[];
  diffJson: EventDiffJson;
}

export function compareSnapshots(
  previousData: Record<string, any> | null,
  currentData: Record<string, any>,
  trackedFields: string[],
  isExplicitHealOperation: boolean = false
): DiffResult {
  const fieldDiffs: Record<string, DiffDetail> = {};
  const brokenFields: string[] = [];
  const healedFields: string[] = [];
  const modifiedFields: string[] = [];

  // If there's no previous snapshot, this is an initial baseline run
  if (!previousData || Object.keys(previousData).length === 0) {
    trackedFields.forEach(field => {
      const val = currentData[field];
      const isMissing = val === null || val === undefined || val === '';
      if (isMissing) {
        brokenFields.push(field);
        fieldDiffs[field] = {
          field,
          status: 'missing',
          previousValue: null,
          currentValue: null,
          message: `Initial extraction failed for field: ${field}`
        };
      } else {
        fieldDiffs[field] = {
          field,
          status: 'unchanged',
          previousValue: null,
          currentValue: val
        };
      }
    });

    const classifiedType: EventType = brokenFields.length > 0 ? 'structural_break' : 'initial_run';

    return {
      hasChange: true,
      classifiedType,
      brokenFields,
      healedFields: [],
      modifiedFields: [],
      diffJson: {
        classifiedType,
        brokenFields,
        healedFields: [],
        modifiedFields: [],
        fieldDiffs,
        previousSnapshot: {},
        currentSnapshot: currentData
      }
    };
  }

  // Iterate over all tracked fields
  trackedFields.forEach(field => {
    const prevVal = previousData[field];
    const currVal = currentData[field];

    const prevWasEmpty = prevVal === null || prevVal === undefined || prevVal === '';
    const currIsEmpty = currVal === null || currVal === undefined || currVal === '';

    if (!prevWasEmpty && currIsEmpty) {
      // Field was previously present, but now returned empty/null -> STRUCTURAL BREAK!
      brokenFields.push(field);
      fieldDiffs[field] = {
        field,
        status: 'missing',
        previousValue: prevVal,
        currentValue: null,
        message: `Field returned null/empty. Expected value of type ${typeof prevVal}.`
      };
    } else if (prevWasEmpty && !currIsEmpty) {
      // Field was missing/broken and is now recovered -> HEALED!
      healedFields.push(field);
      fieldDiffs[field] = {
        field,
        status: 'healed',
        previousValue: null,
        currentValue: currVal,
        message: `Extraction restored for field ${field}.`
      };
    } else if (!currIsEmpty && JSON.stringify(prevVal) !== JSON.stringify(currVal)) {
      // Value modified
      modifiedFields.push(field);
      fieldDiffs[field] = {
        field,
        status: 'modified',
        previousValue: prevVal,
        currentValue: currVal,
        message: `Value updated from "${prevVal}" to "${currVal}"`
      };
    } else {
      // Unchanged
      fieldDiffs[field] = {
        field,
        status: 'unchanged',
        previousValue: prevVal,
        currentValue: currVal
      };
    }
  });

  // Determine overall classification
  let classifiedType: EventType | 'no_change' = 'no_change';

  if (brokenFields.length > 0) {
    classifiedType = 'structural_break';
  } else if (isExplicitHealOperation || healedFields.length > 0) {
    classifiedType = 'healed';
  } else if (modifiedFields.length > 0) {
    classifiedType = 'value_change';
  } else {
    classifiedType = 'no_change';
  }

  const hasChange = classifiedType !== 'no_change';

  return {
    hasChange,
    classifiedType,
    brokenFields,
    healedFields,
    modifiedFields,
    diffJson: {
      classifiedType: (classifiedType === 'no_change' ? 'value_change' : classifiedType) as EventType,
      brokenFields,
      healedFields,
      modifiedFields,
      fieldDiffs,
      previousSnapshot: previousData,
      currentSnapshot: currentData
    }
  };
}
