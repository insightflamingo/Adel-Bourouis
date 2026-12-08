import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }
    return value.trim().length === 0 ? { whitespaceOnly: true } : null;
  };
}


export function futureOrTodayDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value || typeof value !== 'string') {
      return null;
    }

    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) {
      return null;
    }

    const [year, month, day] = parts;
    const inputDate = new Date(year, month - 1, day);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return inputDate.getTime() < today.getTime() ? { pastDate: true } : null;
  };
}


export function completedTaskRequiresDueDateValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const status = group.get('status')?.value;
    const dueDate = group.get('dueDate')?.value;

    if (status === 'Terminé' && (!dueDate || String(dueDate).trim() === '')) {
      return { dueDateRequiredWhenCompleted: true };
    }

    return null;
  };
}
