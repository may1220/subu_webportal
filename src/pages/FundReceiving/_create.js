import { Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, TextField } from "@mui/material";
import { Box } from "@mui/system";
// import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Dropdown, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TYDatePicker, TextBox } from "../../components";
import { useFundReceiving, useMetaData, useNewRows } from "../../features";
import { addCommas, removeNonNumeric } from "../../utils/string";

/**
 * ## Create deposit
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @returns 
 */
const CreateFundReceiving = (props) => {
      const [fundReceivedDate, setFundReceivedDate] = useState(null);
      const { createFundReceiving, apiAction, refreshDialogState } = useFundReceiving();
      const { addNewRow } = useNewRows();

      const { donors, refreshMetaData } = useMetaData();

      const {
            register,
            handleSubmit,
            setValue,
            setError,
            reset,
            formState: { errors }
      } = useForm();

      const onFundReceivingDateChange = (date) => {
            // const isoDate = date ? dayjs(date).toISOString() : null;
            setValue('fund_received_date', date, { shouldValidate: true });
            setFundReceivedDate(date);
      }
      const onSubmit = (data) => {
            setFundReceivedDate(null);
            const sentData = {
                  ...data,
                  funding_received_amount: parseInt(removeNonNumeric(data.funded_amount)),
                  funding_received_date: data.fund_received_date
            }
            createFundReceiving(sentData).then((val) => {
                  let id = val._id;
                  addNewRow(id);
                  props.handleClose();
            }).catch(err => {
                  if (err.data) {
                        Object.entries(err.data).forEach(([fieldName, message]) => {
                              setError(fieldName, { type: 'custom', message });
                        })
                  }
            })
      }

      const handleClose = () =>{
            props.handleClose();
            setFundReceivedDate(null);
      }

      useEffect(() => {
            if (props.isOpen) {
                  refreshMetaData(['donor']);
                  refreshDialogState();
                  setFundReceivedDate(null);
                  reset();
            }
      }, [props.isOpen]);

      const handleOnChangeFundedAmount = (val) => {
            setValue("funded_amount", addCommas(removeNonNumeric(val)))
      }

      return (
            <>
                  <Dialog open={props.isOpen} maxWidth="100%">
                        <StyledDialogHeader title="Create New Funding Contract Record">
                              <StyledIconButton label="Close" onClick={() => handleClose()}>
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
                                    {/* DONOR SELECTOR WILL BE HERE */}
                                    <Dropdown
                                          label='Donor' 
                                          placeholder="Select donor..."
                                          dataSource={donors.map(x => ({ 'id': x.id, 'label': x.label }))}
                                          errMsg={errors.donor_id?.message}
                                          sx={{ alignSelf: 'start' }}
                                          selectedOption={val => setValue('donor_id', val?.id ?? null, { shouldValidate: false })} />
                                    <TextField
                                          sx={{ display: 'none' }}
                                          {
                                          ...register('donor_id', {
                                                required: 'Donor name is required'
                                          })
                                          }
                                    />

                                    <TYDatePicker
                                          fullWidth={true}
                                          label={"Fund Contract Date"}
                                          value={fundReceivedDate}
                                          setDate={onFundReceivingDateChange}
                                          error={errors.fund_received_date?.message ?? ''}
                                          errorMsg={errors.fund_received_date?.message ?? ''}
                                    />

                                    <TextField
                                          sx={{ display: 'none' }}
                                          {...register('fund_received_date', { required: ' Fund receiving date is required' })} />


                                    <TextBox
                                          label="Funded Amount"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.funded_amount)}
                                          helperText={errors.funded_amount?.message ?? ''}
                                          inputProps={register('funded_amount')}
                                          {
                                          ...register('funded_amount', {
                                                required: 'Funded amount is required',
                                                pattern: {
                                                      value: /\d/,
                                                      message: 'Invalid value! Must be number.'
                                                }
                                          })
                                          }
                                          onChange={(e) => handleOnChangeFundedAmount(e.target.value)}
                                    />

                              </Box>
                        </DialogContent>

                        <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>

                              <Button onClick={() => handleClose()} variant="outlined">Cancel</Button>

                              <LoadingButton
                                    isLoading={apiAction.isLoading}
                                    label="Submit"
                                    onClick={handleSubmit(onSubmit)}
                                    loadingIconSize={20}
                              />

                        </StyledDialogAction>

                  </Dialog>
            </>
      )
}

export default CreateFundReceiving;