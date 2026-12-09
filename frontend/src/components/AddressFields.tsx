import { useEffect, useRef, useState } from 'react';
import {
  useWatch,
  type Control,
  type FieldValues,
  type Path,
  type PathValue,
  type UseFormClearErrors,
  type UseFormRegister,
  type UseFormSetError,
  type UseFormSetValue,
} from 'react-hook-form';
import { Input } from './Input';
import {
  fetchPincodeOnline,
  isValidIndianPincode,
  lookupByPincode,
} from '../utils/addressLookup';

interface AddressFieldsProps<T extends FieldValues> {
  register: UseFormRegister<T>;
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  setError: UseFormSetError<T>;
  clearErrors: UseFormClearErrors<T>;
  errors: Record<string, { message?: string }>;
  initialPostalCode?: string;
}

/**
 * Shared address section with manual House/Area entry and Indian 6-digit PIN auto-fill
 * for City, State, and Country.
 */
export function AddressFields<T extends FieldValues>({
  register,
  control,
  setValue,
  setError,
  clearErrors,
  errors,
  initialPostalCode = '',
}: AddressFieldsProps<T>) {
  const [isFetchingPostal, setIsFetchingPostal] = useState(false);
  const watchedPostalCode = useWatch({
    control,
    name: 'postalCode' as Path<T>,
  }) as string | undefined;
  const skippedInitialRef = useRef(false);

  useEffect(() => {
    const raw = (watchedPostalCode || '').trim();
    const cleaned = raw.replace(/\D/g, '');

    const setField = (name: string, val: string, shouldValidate: boolean) => {
      setValue(name as Path<T>, val as PathValue<T, Path<T>>, { shouldValidate });
    };

    // Preserve saved values on initial mount in edit mode until postal code is modified
    if (!skippedInitialRef.current) {
      skippedInitialRef.current = true;
      if (initialPostalCode && raw === initialPostalCode.trim()) {
        return;
      }
    }

    if (!raw) {
      setIsFetchingPostal(false);
      return;
    }

    if (cleaned.length === 6 && !isValidIndianPincode(cleaned)) {
      setIsFetchingPostal(false);
      setError('postalCode' as Path<T>, {
        type: 'manual',
        message: 'Please enter a valid 6-digit Indian PIN code',
      });
      return;
    }

    if (cleaned.length !== 6) {
      setIsFetchingPostal(false);
      return;
    }

    clearErrors('postalCode' as Path<T>);

    // Immediate offline prefix lookup
    const local = lookupByPincode(cleaned);
    if (local) {
      if (local.city) setField('city', local.city, true);
      if (local.state) setField('state', local.state, true);
      setField('country', local.country || 'India', true);
    }

    // Online refinement via India Post API
    let cancelled = false;
    const ctrl = new AbortController();
    setIsFetchingPostal(true);

    fetchPincodeOnline(cleaned, ctrl.signal)
      .then((online) => {
        if (cancelled || !online) return;

        if (online.notFound) {
          setField('city', '', false);
          setField('state', '', false);
          setField('country', '', false);
          setError('postalCode' as Path<T>, {
            type: 'manual',
            message: 'Invalid Indian PIN code. No location found.',
          });
          return;
        }

        clearErrors('postalCode' as Path<T>);
        if (online.city) setField('city', online.city, true);
        if (online.state) setField('state', online.state, true);
        setField('country', online.country || 'India', true);
      })
      .finally(() => {
        if (!cancelled) setIsFetchingPostal(false);
      });

    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [watchedPostalCode, initialPostalCode, setValue, setError, clearErrors]);

  return (
    <section>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
        Address
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="House / Street"
          placeholder="e.g. Rose Villa, MG Road"
          error={errors.house?.message}
          {...register('house' as Path<T>)}
        />
        <Input
          label="Area"
          placeholder="e.g. Kakkanad"
          error={errors.area?.message}
          {...register('area' as Path<T>)}
        />
        <Input
          label="Postal Code"
          placeholder="e.g. 682030"
          maxLength={6}
          error={errors.postalCode?.message}
          helperText={
            isFetchingPostal
              ? 'Auto-detecting city, state & country…'
              : 'Enter 6-digit Indian PIN code (starts with 1-8)'
          }
          {...register('postalCode' as Path<T>)}
        />
        <Input
          label="City"
          placeholder="Auto-filled from PIN"
          error={errors.city?.message}
          {...register('city' as Path<T>)}
        />
        <Input
          label="State"
          placeholder="Auto-filled from PIN"
          error={errors.state?.message}
          {...register('state' as Path<T>)}
        />
        <Input
          label="Country"
          placeholder="Auto-filled from PIN"
          error={errors.country?.message}
          {...register('country' as Path<T>)}
        />
      </div>
    </section>
  );
}
