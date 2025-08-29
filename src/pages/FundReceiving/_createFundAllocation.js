import React, { useEffect, useState } from "react";
import { Button, Dialog, DialogContent, FormHelperText, TextField } from "@mui/material";
import { Box } from "@mui/system";
import { useForm } from "react-hook-form";
import { useFundAllocation, useFundReceiving, useOffice } from "../../features";
import { Close } from "@mui/icons-material";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, Dropdown, TextBox, LoadingButton, TYDatePicker } from '../../components';
import dayjs from "dayjs";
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
const CreateFundAllocationDialog = (props) => {
      const { receiving_id } = useParams();
     
      const {createFundAllocation, apiAction, refreshDialogState} = useFundAllocation();
      const { getFundReceivingDetail } = useFundReceiving();
      const { offices,fetchOfficeList,} = useOffice();

      const [data, setData] = useState(null);
      const [refreshFlag, setRefreshFlag] = useState(false);
      
      useEffect(() => {
            const controller = new AbortController();
            getFundReceivingDetail(receiving_id, { signal: controller.signal }).then(rec => {
                  setData(rec);
            });

            return () => controller.abort();
      }, [receiving_id, refreshFlag]);

      
      const contractDate = dayjs(data?.created_at);
   
      const donorId = data?.donor_id;
      const branch = offices.filter(val => val.is_head == false);

      const { register,
            setError,
            handleSubmit,
            reset,
            setValue,
            formState: { errors }
      } = useForm();
      const [allocatedDate, setAllocatedDate] = useState(null);
      const [amountError, setAmountError] = useState(null);
      const onAllocatedDateChange = (date) => {
            // const isoDate = date ? dayjs(date).toISOString() : null;
            setValue('allocated_date', date, { shouldValidate: true });
            setAllocatedDate(date);
      }

      const handleOfficeSelected = (office_name) => {
            const office = offices.filter(val => val.mm_name == office_name)[0] ?? null;
            setValue('office_id', office ? office._id : null, { shouldValidate: false });
      }
      
      const unAllocatedAmount = data?.unallocated_amount;
      const onSubmit = (data) => {
            setAllocatedDate(null);
            setAmountError(null);
            const sentData = {
                  donor_id: donorId,
                  allocated_date: data.allocated_date,
                  branch_id: data.office_id,
                  fund_allocated_total_amount: parseInt(removeNonNumeric(data.fund_allocated_total_amount)),
                  funding_contract_id_number: receiving_id,
                  description: data.description
            }
            if(unAllocatedAmount < sentData.fund_allocated_total_amount){
                 setAmountError("not enough amount to allocate!")
            }else{
                  createFundAllocation(sentData).then(() => {
                        setRefreshFlag(!refreshFlag);
                        props.handleClose();    
                        props.onCreateSuccess();
                  }).catch(err => {
                        if (err.data) {
                              Object.entries(err.data).forEach(([fieldName, message]) => {
                                    setError(fieldName, { type: 'custom', message });
                              })
                        }
                  })
            }
            
      }

      const handleClose = () =>{
            props.handleClose();
            setAllocatedDate(null);
      }

      useEffect(() => {
            fetchOfficeList();
            setAllocatedDate(null);
      }, []);

      useEffect(() => {
            if(props.isOpen){
                  reset();
                  refreshDialogState();
                  setAmountError(null);
            }
      }, [props.isOpen]);

      const handleOnChange = (val) => {
            setValue("fund_allocated_total_amount", addCommas(removeNonNumeric(val)))
      }

      return (
            <>
                  <Dialog open={props.isOpen} maxWidth="100%">

                        <StyledDialogHeader title={"Create Fund Allocation"}>
                              <StyledIconButton label={'Close'} onClick={() => handleClose()}>
                                    <Close />
                              </StyledIconButton>
                        </StyledDialogHeader>

                        <DialogContent>
                              <Box
                                    sx={{ width: { sm: 250, md: 400, lg: 500 } }}
                                    component="form"
                                    noValidate
                                    autoComplete="off"
                              >
                                    <TextBox
                                          label="Donor Name"
                                          defaultValue={data?.donor_name}
                                          InputProps={{
                                          readOnly: true,
                                      }}
                                    />
                                    <TYDatePicker
                                          minDate={contractDate}
                                          fullWidth={true}
                                          label={"Allocated Date"}
                                          value={allocatedDate? allocatedDate : ""}
                                          setDate={onAllocatedDateChange}
                                          error={errors.allocated_date?.message ?? ''}
                                          errorMsg={errors.allocated_date?.message ?? ''}
                                    />
                                    {
                                          /**
                                           * Hidden 
                                           */
                                    }
                                    <TextField
                                          sx={{ display: 'none' }}
                                          {
                                          ...register('allocated_date', {
                                                required: 'Allocated date is required'
                                          })
                                          }
                                    />

                                    <Dropdown
                                          dataSource={branch.map(office => office.mm_name)}
                                          placeholder="Select Branch Name"
                                          selectedOption={handleOfficeSelected}
                                          errMsg={errors.office_id?.message}
                                    />
                                    {
                                          /**
                                           * Hidden
                                           */
                                    }
                                    <TextField
                                          sx={{ display: 'none' }}
                                          {
                                          ...register('office_id', {
                                                required: 'Branch Name is required'
                                          })
                                          }
                                    />


                                    <TextBox
                                          label="Fund Allocated Total Amount" 
                                          placeholder="Type fund allocated total amount"
                                          errMsg={errors.fund_allocated_total_amount?.message}
                                          inputProps={register('fund_allocated_total_amount')}
                                          {
                                          ...register('fund_allocated_total_amount', {
                                                required: 'Fund Allocated total amount is required',
                                                pattern: {
                                                      value: /\d/,
                                                      message: 'Invalid value! Must be number.'
                                                }
                                          })
                                          }
                                          onChange={(e) => handleOnChange(e.target.value)}
                                    />    

                                    <FormHelperText sx={{ color: '#FF0000' }}>
                                          {amountError ?? ''}
                                    </FormHelperText>


                                    <TextBox
                                          label="Description" 
                                          placeholder="Type your Description"
                                          errMsg={errors.description?.message}
                                          inputProps={register('description')}
                                          {
                                          ...register('description', {
                                                required: 'description is required',
                                          })
                                          }
                                    />


                              </Box>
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

export default CreateFundAllocationDialog;
