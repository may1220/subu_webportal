import { Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, FormHelperText, TextField } from "@mui/material";
import { Box } from "@mui/system";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from "../../components";
import CommitteeSelector from "../../components/Inputs/CommitteeSelector";
import { useDeposit } from "../../features";

/**
 * @param {Boolean} isOpen
 * @param {Object} deposit 
 * @param {Function} handleClose 
 * @returns 
 */
const EditFundHandOver = (props) => {
      const { updateDeposit, apiAction } = useDeposit();
      const [deposit, setDeposit] = useState({});
      const {
            register,
            handleSubmit,
            setValue,
            reset,
            formState: { errors, isDirty }
      } = useForm();

      const [cashCollectionDate, setCashCollectionDate] = useState(null);
      const [nextDepositDate, setNextDepositDate] = useState(null);

      const handleCommitteeSelect = (committee) => {
            setValue('committee_id', committee?._id ?? null, { shouldDirty: true });
            setValue('office_id', committee?.office?._id ?? null, { shouldDirty: true });
      }

      const onCashCollectionDateChange = (date) => {
            try {
                  const isoDate = date.toISOString();
                  setValue('cash_collection_date', isoDate, { shouldDirty: true, shouldValidate: true });
                  setCashCollectionDate(isoDate);
            }
            catch (err) {
                  console.error(err);
                  setValue('cash_collection_date', null, { shouldValidate: true });
            }
      }

      const onNextDepositDateChange = (date) => {

            try {
                  const isoDate = date.toISOString();
                  setValue('next_deposit_date', isoDate, { shouldDirty: true, shouldValidate: true });
                  setNextDepositDate(isoDate);
            }
            catch (err) {
                  console.error(err);
                  setValue('next_deposit_date', null, { shouldValidate: true });
            }
      }

      const onSubmit = (data) => {
            updateDeposit(deposit._id, data).then(() => {
                  props.handleClose();
            });
      }

      useEffect(() => {
            const deposit = props.deposit;
            setDeposit(deposit);
            setCashCollectionDate(deposit.cash_collection_date);
            setNextDepositDate(deposit.next_deposit_date);
            reset({
                  committee_id: deposit.committee?._id,
                  office_id: deposit.committee?.office_id,
                  cash_amount: deposit.cash_amount,
                  credit_point: deposit.credit_point,
                  exchange_rate: deposit.exchange_rate,
                  cash_collection_date: deposit.cash_collection_date,
                  next_deposit_date: deposit.next_deposit_date
            });
      }, [props.deposit]);

      return (
            <Dialog open={props.isOpen} maxWidth="100%">
                  <StyledDialogHeader title="Edit Deposit Detail" isLoading={apiAction.isLoading}>
                        <StyledIconButton label='Close' onClick={props.handleClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Box
                              sx={{ width: { sm: 250, md: 500, lg: 600 } }}
                              component="form"
                              noValidate
                              autoComplete="off"
                        >
                              {deposit.committee && <CommitteeSelector onCommitteeSelect={handleCommitteeSelect} iniValue={deposit.committee.mm_committee_name} />}
                              <FormHelperText sx={{ color: '#FF0000' }}>
                                    {errors.committee_id?.message ?? ''}
                              </FormHelperText>
                              {/*
                    * Hidden props
                    */}
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('committee_id', {
                                          required: 'Committee is required'
                                    })
                                    }
                              />
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('office_id')
                                    }
                              />

                              <TextField
                                    label="Cash amount"
                                    variant="outlined"
                                    size="small"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.cash_amount)}
                                    helperText={errors.cash_amount?.message ?? ''}
                                    {
                                    ...register('cash_amount', {
                                          required: 'Cash amount is required',
                                          pattern: {
                                                value: /\d/,
                                                message: 'Invalid value! Must be number.'
                                          }
                                    })
                                    }
                              />
                              <TextBox
                                    label="Credit point"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.credit_point)}
                                    helperText={errors.credit_point?.message ?? ''}
                                    {
                                    ...register('credit_point', {
                                          required: 'Credit point amount is required',
                                          pattern: {
                                                value: /\d/,
                                                message: 'Invalid value! Must be number.'
                                          }
                                    })
                                    }
                              />
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DesktopDatePicker
                                          label="Cash collection date"
                                          inputFormat="YYYY-MM-DD"
                                          value={cashCollectionDate}
                                          onChange={(date) => onCashCollectionDateChange(date ? dayjs(date) : null)}
                                          renderInput={(params) => (<TextField {...params} size="small" fullWidth />)}
                                          componentsProps={{
                                                actionBar: {
                                                      actions: ['clear'],
                                                },
                                          }}
                                    />
                              </LocalizationProvider>
                              <FormHelperText sx={{ color: '#FF0000' }}>
                                    {errors.cash_collection_date?.message ?? ''}
                              </FormHelperText>
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('cash_collection_date', {
                                          required: 'Cash collection date is required'
                                    })
                                    }
                              />

                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DesktopDatePicker
                                          label="Next deposit date"
                                          inputFormat="YYYY-MM-DD"
                                          value={nextDepositDate}
                                          onChange={(date) => onNextDepositDateChange(date ? dayjs(date) : null)}
                                          renderInput={(params) => (<TextField {...params} size="small" fullWidth />)}
                                          componentsProps={{
                                                actionBar: {
                                                      actions: ['clear'],
                                                },
                                          }}
                                    />
                              </LocalizationProvider>
                              <FormHelperText sx={{ color: '#FF0000' }}>
                                    {errors.next_deposit_date?.message ?? ''}
                              </FormHelperText>
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('next_deposit_date', {
                                          required: 'Next deposit date is required'
                                    })
                                    }
                              />
                              <TextBox
                                    label="Exchange rate"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.exchange_rate)}
                                    helperText={errors.exchange_rate?.message ?? ''}
                                    {
                                    ...register('exchange_rate', {
                                          required: 'Exchange rate is required',
                                          pattern: {
                                                value: /\d/,
                                                message: 'Invalid value! Must be number.'
                                          }
                                    })
                                    }
                              />
                        </Box>
                  </DialogContent>
                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button onClick={props.handleClose} variant="outlined">Discard</Button>
                        <LoadingButton
                              isLoading={apiAction.isLoading}
                              label="Update"
                              onClick={handleSubmit(onSubmit)}
                              loadingIconSize={20}
                              disabled={!isDirty}
                        />
                  </StyledDialogAction>
            </Dialog>
      )
}

export default EditFundHandOver;