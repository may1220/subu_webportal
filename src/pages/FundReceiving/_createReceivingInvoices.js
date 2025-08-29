import React, { useEffect, useState } from "react";
import { Button, Dialog, DialogContent, FormHelperText, TextField } from "@mui/material";
import { Box } from "@mui/system";
import { useForm } from "react-hook-form";
import {
      useFundReceivingInvoice,
      useFundReceiving
} from "../../features";
import { Close } from "@mui/icons-material";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox, LoadingButton, TYDatePicker } from '../../components';
// import dayjs from "dayjs";
import FundReceivingInvoicePrintPreview from "./_FundReceivingInvoicePrintPreview";
import { useParams } from 'react-router-dom';
import { addCommas, removeNonNumeric } from "../../utils/string";

/**
 * 
 * @param {String} committeeId Related committee id
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @param {Function} onCreateSuccess
 * @returns 
 */
const CreateReceivingInvoicesDialog = (props) => {

      const { isOpen, mode } = props.dialogProps;
      const invData = props.dialogProps.data;

      const { receiving_id } = useParams();
      // const { donors } = useMetaData();
      const { getFundReceivingDetail } = useFundReceiving();

      const [data, setData] = useState(null);
      const [refreshFlag, setRefreshFlag] = useState(false);

      const donorId = data?.donor_id;
      const {
            createFundReceivingInvoice,
            editFundReceivingInvoice,
            refreshDialogState,
            fundReceivingInvoice,
            getFundReceivingInvoiceListByContractId,
            apiAction
      } = useFundReceivingInvoice();

      const { register,
            setError,
            handleSubmit,
            reset,
            setValue, formState: { errors, isDirty }
      } = useForm();
      const [printDialog, setPrintDialog] = useState({ isOpen: false, id: null });
      const [amountError, setAmountError] = useState(null);

      useEffect(() => {
            const controller = new AbortController();
            getFundReceivingDetail(receiving_id, { signal: controller.signal }).then(rec => {
                  setData(rec);
            });

            return () => controller.abort();
      }, [receiving_id, refreshFlag]);

      const openPrintDialog = (data) => {
            setPrintDialog(() => ({ isOpen: true, id: data }));
      }
      const closePrintDialog = () => {
            setPrintDialog(() => ({ isOpen: false }));
            // handleOnClose();
      }

      const [fundReceivingInvoiceDate, setFundReceivingInvoiceDate] = useState(null);

      const onfundReceivingInvoiceDateChange = (date) => {
            // const isoDate = date ? dayjs(date).toISOString() : null;
            setValue('fund_receiving_invoice_date', date, { shouldValidate: true });
            setFundReceivingInvoiceDate(date);
      }

      const fundingContractAmount = data?.funding_received_amount;
      const fundReceivingAmount = fundReceivingInvoice?.reduce((accumulator, item) => accumulator + item.funding_receiving_invoice_amount, 0);
      

      const onSubmit = (data) => {
            if (isDirty) {
                  if (mode == 'view') {
                        props.handleClose();
                  } else if (mode == 'create') {
                        setFundReceivingInvoiceDate(null);
                        setAmountError(null);
                        const sentData = {
                              ...data,
                              donor_id: donorId,
                              funding_contract_id_number: receiving_id,
                              fund_receiving_invoice_amount: parseInt(removeNonNumeric(data.fund_receiving_invoice_amount))
                        }
                        const total_receiving_amount = fundReceivingAmount + sentData.fund_receiving_invoice_amount;
                        if (fundingContractAmount < total_receiving_amount) {
                              setAmountError("Total Fund Receiving amount is larger than the Fund Contract Amount!")
                              // props.handleClose();
                        } else {
                              createFundReceivingInvoice(sentData).then((val) => {
                                    setRefreshFlag(!refreshFlag);
                                    props.onCreateSuccess();
                                    props.handleClose();
                                    openPrintDialog(val._id);
                              }).catch(err => {
                                    if (err.data) {
                                          Object.entries(err.data).forEach(([fieldName, message]) => {
                                                setError(fieldName, { type: 'custom', message });
                                          })
                                    }
                              })
                        }
                  } else if (mode == 'edit') {
                        const sentData = {
                              ...data,
                              _id: invData._id
                        }
                        editFundReceivingInvoice(sentData).then(() => {
                              props.handleClose();
                        }).catch(err => {
                              if (err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, { type: 'custom', message });
                                    })
                              }
                        })
                  }
            }
      }

      const handleClose = () => {
            props.handleClose();
            setFundReceivingInvoiceDate(null);
      }

      useEffect(() => {
            if (isOpen) {
                  reset();
                  refreshDialogState();
                  setAmountError(null);
                  setFundReceivingInvoiceDate(null);
            }
            getFundReceivingInvoiceListByContractId(receiving_id)
      }, [isOpen]);

      const handleOnChangeInvoiceAmount = (val) => {
            setValue("fund_receiving_invoice_amount", addCommas(removeNonNumeric(val)))
      }

      return (
            <>
                  <FundReceivingInvoicePrintPreview isOpen={printDialog.isOpen} id={printDialog.id} handleClose={closePrintDialog} />
                  <Dialog open={isOpen} maxWidth="100%">

                        <StyledDialogHeader title={"Create Fund Receiving Invoice"}>
                              <StyledIconButton label={'Close'} onClick={() => handleClose()}>
                                    <Close />
                              </StyledIconButton>
                        </StyledDialogHeader>

                        <DialogContent>
                              {
                                    mode === 'create' && (
                                          <Box
                                                sx={{ width: { sm: 250, md: 800, lg: 800 } }}
                                                component="form"
                                                noValidate
                                                autoComplete="off"
                                          >
                                                <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '1fr 1fr' }, gap: '10px' }}>
                                                      <TextBox
                                                            label="Donor Name"
                                                            defaultValue={data.donor_name}
                                                            InputProps={{
                                                                  readOnly: true,
                                                            }}
                                                      />
                                                      <TextBox
                                                            label="Funding Contract ID Number"
                                                            defaultValue={data.contract_id}
                                                            InputProps={{
                                                                  readOnly: true,
                                                            }}
                                                      />
                                                </Box>

                                                <TextBox
                                                      label="Description" placeholder="Type description"
                                                      errMsg={errors.description?.message}
                                                      inputProps={register('description')}
                                                      {
                                                      ...register('description', {
                                                            required: 'Description is required',
                                                      })
                                                      }
                                                />

                                                <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '1fr 1fr' }, gap: '10px' }}>
                                                      <Box>
                                                            <TextBox
                                                                  label="Fund Receiving Invoice Amount" placeholder="Type Fund Receiving Invoice Amount"
                                                                  errMsg={errors.fund_receiving_invoice_amount?.message}
                                                                  inputProps={register('fund_receiving_invoice_amount')}
                                                                  {
                                                                  ...register('fund_receiving_invoice_amount', {
                                                                        required: 'Fund Receiving Invoice Amount is required',
                                                                        pattern: {
                                                                              value: /\d/,
                                                                              message: 'Invalid value! Must be number.'
                                                                        }
                                                                  })
                                                                  }
                                                                  onChange={(e) => handleOnChangeInvoiceAmount(e.target.value)}
                                                            />
                                                            <FormHelperText sx={{ color: '#FF0000' }}>
                                                                  {amountError ?? ''}
                                                            </FormHelperText>
                                                      </Box>

                                                      <TYDatePicker
                                                            fullWidth={true}
                                                            label={"Funding Receiving Invoice Date"}
                                                            value={fundReceivingInvoiceDate}
                                                            setDate={onfundReceivingInvoiceDateChange}
                                                            error={errors.fund_receiving_invoice_date?.message ?? ''}
                                                            errorMsg={errors.fund_receiving_invoice_date?.message ?? ''}
                                                      />
                                                      {
                                                            /**
                                                             * Hidden 
                                                             */
                                                      }
                                                      <TextField
                                                            sx={{ display: 'none' }}
                                                            {
                                                            ...register('fund_receiving_invoice_date', {
                                                                  required: 'Fund receiving invoice date is required'
                                                            })
                                                            }
                                                      />
                                                </Box>


                                                <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '1fr 1fr' }, gap: '10px' }}>
                                                      <TextBox
                                                            label="Reference Number" placeholder="Type reference number ..."
                                                            errMsg={errors.reference_number?.message}
                                                            inputProps={register('reference_number')}
                                                            {
                                                            ...register('reference_number', {
                                                                  required: 'Reference number is required',
                                                            })
                                                            }
                                                      />

                                                      <TextBox
                                                            label="Fund Receiver Name" placeholder="Type fund receiver name     "
                                                            errMsg={errors.fund_receiver_name?.message}
                                                            inputProps={register('fund_receiver_name')}
                                                            {
                                                            ...register('fund_receiver_name', {
                                                                  required: 'Fund receiver name is required',
                                                            })
                                                            }
                                                      />
                                                </Box>

                                          </Box>
                                    )
                              }
                              {
                                    mode === 'edit' && (
                                          <Box
                                                sx={{ width: { sm: 250, md: 800, lg: 800 } }}
                                                component="form"
                                                noValidate
                                                autoComplete="off"
                                          >
                                                <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '1fr 1fr' }, gap: '10px' }}>
                                                      <TextBox
                                                            defaultValue={invData.reference_number}
                                                            label="Reference Number" placeholder="Type reference number ..."
                                                            errMsg={errors.reference_number?.message}
                                                            inputProps={register('reference_number')}
                                                            {
                                                            ...register('reference_number', {
                                                                  required: 'Reference number is required',
                                                            })
                                                            }
                                                      />
                                                </Box>
                                                <TextBox
                                                      defaultValue={invData.description}
                                                      label="Description" placeholder="Type description"
                                                      errMsg={errors.description?.message}
                                                      inputProps={register('description')}
                                                      {
                                                      ...register('description', {
                                                            required: 'Description is required',
                                                      })
                                                      }
                                                />
                                          </Box>
                                    )
                              }
                        </DialogContent>

                        <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                              <Button variant="outlined" onClick={() => handleClose()}>Cancel</Button>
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

export default CreateReceivingInvoicesDialog;