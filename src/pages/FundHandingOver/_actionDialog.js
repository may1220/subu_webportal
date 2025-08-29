import { Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, Divider, TextField, Typography } from "@mui/material";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Box } from "@mui/system";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Dropdown, LoadingButton, RadioButtonGroup, StyledDialogAction, StyledDialogHeader, StyledIconButton, TYDatePicker, TextBox } from "../../components";
import {
      useCommittee, useFundAllocation, useFundingHandover, useMetaData,
      useNewRows,
      useUser
} from "../../features";
import { addCommas, removeNonNumeric } from "../../utils/string";

const validationSchema = yup.object().shape({
      donor_id: yup
            .string()
            .required('Donor is required'),
      committee_id: yup
            .string()
            .required("Committee is required"),
      handover_amount: yup
            .string()
            .matches(/\d/, "Invalid value! must be a number.")
            .required("Handover amount is required"),
      funding_handover_date: yup
            .string()
            .required('Fund Transfer Date is required'),
      member_count: yup
            .string(),
      amount_for_each_member: yup
            .string()
});

/**
 * ## Create deposit
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @param {Object} fundHandover default fund handover
 * @param {String("edit" | "create")} mode
 * @returns 
 */
const FundHandoverActionDialog = (props) => {
      const { userData } = useUser();
      const committee_id = props.committee ?
            props.committee._id :
            props.fundHandover?.committee._id ?
                  props.fundHandover.committee._id : null;
      const committeeName = props.committee ?
            props.committee.mm_committee_name :
            props.fundHandover?.committee ?
                  props.fundHandover.committee.mm_committee_name : null;
      const defaultValues = {
            office_id: props.fundHandover?.office_id || null,
            donor_id: props.fundHandover?.donor_id,
            funding_handover_date: props.fundHandover?.funding_handover_date ? dayjs(props.fundHandover.funding_handover_date).format('YYYY-MM-DD') : null,
            committee_id: committee_id || null,
            member_count: props.fundHandover?.member_count || 0,
            handover_amount: props.fundHandover?.handover_amount ? addCommas(removeNonNumeric(props.fundHandover.handover_amount)) : 0,
            amount_for_each_member: props.fundHandover?.amount_for_each_member ? addCommas(removeNonNumeric(props.fundHandover.amount_for_each_member)) : 0
      };

      const {
            register,
            handleSubmit,
            setValue,
            getValues,
            setError,
            reset,
            control,
            formState: { errors, isDirty }
      } = useForm({
            resolver: yupResolver(validationSchema),
            defaultValues: defaultValues,
            values: defaultValues
      });

      const { donors, refreshMetaData } = useMetaData();
      const { addNewRow } = useNewRows();

      const [fundtype, setFundType] = useState('initial');
      const [fundingHandoverDate, setFundingHandoverDate] = useState(null);
      const [lastAllocatedDate, setLastAllocatedDate] = useState(null);
      const {
            createFundingHandover,
            updateFundingHandover,
            apiAction, refreshDialogState } = useFundingHandover();

      const { getRelatedMemberList } = useCommittee();
      const { getAllocationByOfficeId } = useFundAllocation();

      const onFundingHandoverDateChange = (date) => {
            const isoDate = date ? dayjs(date).toISOString() : null;
            setValue('funding_handover_date', date, { shouldValidate: true });
            setFundingHandoverDate(isoDate);
      }

      const handleAmountForEachChange = (val) => {
            let amount = removeNonNumeric(val);
            const data = getValues();
            setValue('amount_for_each_member', addCommas(amount));
            setValue('handover_amount', addCommas(removeNonNumeric(Number(amount) * Number(data.member_count))));
      }

      const handleActiveMemberCountChange = (count) => {
            const data = getValues();
            setValue('handover_amount', addCommas(removeNonNumeric(Number(count) * Number(removeNonNumeric(data.amount_for_each_member)))));
      }

      const onSubmit = (data) => {
            const submitData = {
                  ...data,
                  office_id: userData?.office_id,
                  member_count: parseInt(removeNonNumeric(data.member_count)),
                  handover_amount: parseInt(removeNonNumeric(data.handover_amount)),
                  amount_for_each_member: parseInt(removeNonNumeric(data.amount_for_each_member)),
            };
            const execFunc = () => props.mode == 'create' ? createFundingHandover(submitData) : props.mode == 'edit' ? updateFundingHandover(props.fundHandover._id, submitData) : '';
            execFunc().then((data) => {
                  if (props.mode == 'create') {
                        let id = data._id;
                        addNewRow(id);
                  }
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

      const onFundTypeChange = (val) => {
            setFundType(val);
      }

      useEffect(() => {
            if (!props.isOpen) {
                  setFundingHandoverDate(null)
                  reset();
                  refreshDialogState();
                  refreshMetaData(['office', 'donor']);
                  getAllocationByOfficeId(userData.office_id)
                        .then((data) => {
                              setLastAllocatedDate(data.allocated_date);
                        })
                        .catch(err => console.log(err));
            }
      }, [props.isOpen]);

      useEffect(() => {
            if (committee_id) {
                  getRelatedMemberList(committee_id, { "filters[status]": "active" }).then(data => {
                        setValue('member_count', data.length);
                        handleActiveMemberCountChange(data.length);
                  });
            } else {
                  setValue('member_count', 0);
                  handleActiveMemberCountChange(0);
            }
      }, [committee_id]);

      useEffect(() => {
            if (props.fundHandover) {
                  setFundingHandoverDate(new Date(props.fundHandover.handover_date));
            }
      }, [props.fundHandover]);

      return (
            <>
                  <Dialog open={props.isOpen} maxWidth="100%">
                        <StyledDialogHeader title={`${props.mode == 'create' ? 'Create' : 'Edit'} Funding Transfer`}>
                              <StyledIconButton label="Close" onClick={props.handleClose}>
                                    <Close />
                              </StyledIconButton>
                        </StyledDialogHeader>
                        <DialogContent>
                              <Box
                                    sx={{ width: { sm: 250, md: 500, lg: 600 }, display: 'flex', flexDirection: 'column' }}
                                    component="form"
                                    noValidate
                                    autoComplete="off"
                              >
                                    <Caption label='Transfer Date' noDivider />
                                    <TYDatePicker
                                          fullWidth={true}
                                          label={"Select Date"}
                                          value={fundingHandoverDate}
                                          setDate={onFundingHandoverDateChange}
                                          error={errors.funding_handover_date?.message ?? ''}
                                          errorMsg={errors.funding_handover_date?.message ?? ''}
                                          minDate={lastAllocatedDate}
                                    />
                                    <TextField
                                          sx={{ display: 'none' }}
                                          {...register('funding_handover_date', { required: 'Funding transfer date is required' })} />

                                    <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                                          <Caption label='From :' noDivider />
                                          <Typography sx={{ mb: 0, ml: 2, fontWeight: '400' }} variant="caption">{userData.office}</Typography>
                                    </Box>
                                    <Dropdown
                                          label='Donor'
                                          placeholder="Select donor..."
                                          fullWidth={true}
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


                                    {/* Fund TYPE */}
                                    <RadioButtonGroup
                                          data={['initial', 'additional']}
                                          control={control}
                                          value={fundtype}
                                          name={'fund_type'}
                                          label={'Fund Type'}
                                          errorMessage={errors?.shop_type?.message}
                                          onChange={onFundTypeChange}
                                    />

                                    <Caption label='To' noDivider />
                                    <TextBox
                                          label="Committee Name"
                                          defaultValue={committeeName}
                                          InputProps={{
                                                readOnly: true,
                                          }}
                                    />
                                    {
                                          fundtype === 'initial' ? (

                                                <>
                                                      <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                                                            <TextBox
                                                                  label="Active Member"
                                                                  sx={{ maxWidth: "49%" }}
                                                                  helperText={errors.member_count?.message ?? ''}
                                                                  inputProps={{ ...register('member_count'), readOnly: true }}
                                                                  readOnly
                                                            />
                                                            <Box sx={{ flexGrow: 1 }} />
                                                            <TextBox
                                                                  label="Amount For Each Member"
                                                                  sx={{ maxWidth: "50%" }}
                                                                  helperText={errors.amount_for_each_member?.message ?? ''}
                                                                  inputProps={{ ...register('amount_for_each_member') }}
                                                                  onChange={(e) => handleAmountForEachChange(e.target.value)}
                                                            />
                                                      </Box>

                                                      <Caption label='Total Fund' noDivider />
                                                      <TextBox
                                                            label="Amount"
                                                            sx={{ minWidth: "100%" }}
                                                            error={Boolean(errors.handover_amount)}
                                                            helperText={errors.handover_amount?.message ?? ''}
                                                            inputProps={{ ...register('handover_amount'), readOnly: true }}
                                                            {
                                                            ...register('handover_amount', {
                                                                  required: 'Transfer amount cl is required',
                                                                  pattern: {
                                                                        value: /\d/,
                                                                        message: 'Invalid value! Must be number.'
                                                                  }
                                                            })
                                                            }
                                                      />
                                                </>
                                          ) : (
                                                <>
                                                      <Caption label='Total Fund' noDivider />
                                                      <TextBox
                                                            label="Amount"
                                                            sx={{ minWidth: "100%" }}
                                                            error={Boolean(errors.handover_amount)}
                                                            helperText={errors.handover_amount?.message ?? ''}
                                                            inputProps={{ ...register('handover_amount') }}
                                                      />
                                                </>

                                          )
                                    }




                              </Box>
                        </DialogContent>
                        <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                              <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                              <LoadingButton
                                    isLoading={apiAction.isLoading}
                                    label="Submit"
                                    onClick={handleSubmit(onSubmit)}
                                    loadingIconSize={20}
                                    disabled={!isDirty}
                              />
                        </StyledDialogAction>
                  </Dialog>
            </>
      )
}

export default FundHandoverActionDialog;

const Caption = (props) => {
      return (
            <>
                  {!props.noDivider && <Divider sx={{ mt: 2 }} />}
                  <Typography sx={{ mb: 0 }} variant="caption">{props.label}</Typography>
            </>
      )
}