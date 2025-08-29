import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { LoadingButton, ReadOnlyTextBox, SessionBox, SessionBoxContent, SessionBoxHeader, StatusChip, StyledIconButton, } from '../../components';
import { useFundingHandover, useUser } from '../../features';
import { useParams } from 'react-router-dom';
import HistoryIcon from '@mui/icons-material/History';
import FundingHandoverTransactionHistory from './_transactionHistory';
import { useConfirmDialog, useNoti } from '../../providers';
import FundHandoverPrintPreview from "./_fundHandoverPrintPreview";

const fundHandoverStatus = Object.freeze({
      DRAFT: 'draft',
      SUBMITTED: 'submitted',
      APPROVED: 'approved',
      REJECTED: 'rejected',
      TRANSFERRED: 'transferred'
});

/**
 * 
 * @param {Boolean} isOpen true to open dialog false to close dialog
 * @param {Event} handleClose event
 * @returns DialogBox
 */
const FundHandOverDetail = () => {
      const { handover_id } = useParams();
      const { ConfirmDialog, showConfirmDialog } = useConfirmDialog();
      const { isHeadOfficeUser } = useUser();
      const {
            getFundingHandoverDetail,
            approveFundingHandover,
            submitFundingHandOver,
            rejectFundingHandover,
            transferFundingToCommittee,
            apiAction,
      } = useFundingHandover();
      const [fundHandover, setFundHandover] = useState(null);
      const [refreshFlag, setRefreshFlag] = useState(false);
      const [transactionHistory, setTransactionHistory] = useState({ isOpen: false });
      const [printDialog, setPrintDialog] = useState({ isOpen: false });

      const { showNoti } = useNoti();

      const handleSubmitFundHandover = () => {
            showConfirmDialog({
                  type: 'success',
                  title: 'Funding Transfer Submission',
                  description: `Are you sure the confirmation of funding transfer submission to head office
                   for ${fundHandover.committee?.mm_committee_name} committee`,
                  handleConfirm: async () => { await submitFundingHandOver(handover_id); setRefreshFlag(!refreshFlag) }
            })
      }

      const handleApproveFundHandover = () => {
            showConfirmDialog({
                  type: 'success',
                  title: 'Funding Transfer Approval',
                  description: `Are you sure the confirmation of funding transfer approval for ${fundHandover.committee?.mm_committee_name} committee?`,
                  handleConfirm: async () => { await approveFundingHandover(handover_id); setRefreshFlag(!refreshFlag) }
            })
      }

      const handleRejectFundHandover = () => {
            showConfirmDialog({
                  type: 'error',
                  title: 'Funding Transfer Rejection',
                  description: `Are you sure the confirmation of funding transfer rejection for ${fundHandover.committee?.mm_committee_name} committee?`,
                  handleConfirm: async () => { await rejectFundingHandover(handover_id); setRefreshFlag(!refreshFlag) }
            })
      }

      const handleTransferFundHandover = () => {
            showConfirmDialog({
                  type: 'success',
                  title: 'Funding Transfer To Committee',
                  description: `The head office has approved funding transfer to ${fundHandover.committee?.mm_committee_name} committee. 
                                    Transfer total amount of ${fundHandover.handover_amount}?
                              `,
                  handleConfirm: () => { confirmFundHandover() }
            })
      }

      const confirmFundHandover = () => {
            transferFundingToCommittee(handover_id).then(() => {
                  setRefreshFlag(!refreshFlag);
                  openPrintDialog();
            }).catch(err => {
                  if (err.data) {
                        showNoti(err.data, 'error');
                  }
            })
      }

      const openPrintDialog = () => {
            setPrintDialog(() => ({ isOpen: true }));
      }
      const closePrintDialog = () => {
            setPrintDialog(() => ({ isOpen: false }));
      }

      useEffect(() => {
            getFundingHandoverDetail(handover_id).then(data => {
                  setFundHandover(data);
            });
      }, [refreshFlag, handover_id]);

      return (
            fundHandover &&
            <SessionBox>
                  <ConfirmDialog />
                  <FundingHandoverTransactionHistory handover_id={handover_id} isOpen={transactionHistory.isOpen} handleClose={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: false }))} />
                  <FundHandoverPrintPreview
                        isOpen={printDialog.isOpen}
                        data={handover_id}
                        handleClose={closePrintDialog}
                  />
                  <SessionBoxHeader>
                        <FundingHandoverStatusChip status={fundHandover.status} />
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>

                              {
                                    isHeadOfficeUser() ?
                                          fundHandover.status == fundHandoverStatus.SUBMITTED &&
                                          <>
                                                <LoadingButton
                                                      label="Approve"
                                                      isLoading={apiAction.isLoading}
                                                      loadingIconSize={20}
                                                      disabled={apiAction.isLoading}
                                                      onClick={handleApproveFundHandover}
                                                      action="approveRejectFundTransfer"
                                                />
                                                <LoadingButton
                                                      label="Reject"
                                                      isLoading={apiAction.isLoading}
                                                      loadingIconSize={20}
                                                      disabled={apiAction.isLoading}
                                                      onClick={handleRejectFundHandover}
                                                      action="approveRejectFundTransfer"
                                                />
                                          </>
                                          : null
                              }

                              {
                                    !isHeadOfficeUser() ?
                                          <>
                                                {
                                                      (fundHandover.status == fundHandoverStatus.DRAFT || fundHandover.status == fundHandoverStatus.REJECTED) && fundHandover.amount_for_each_member != 0 &&
                                                      <LoadingButton
                                                            label="Submit"
                                                            isLoading={apiAction.isLoading}
                                                            loadingIconSize={20}
                                                            disabled={apiAction.isLoading}
                                                            onClick={handleSubmitFundHandover}
                                                            action="submitFundTransfer"
                                                      />
                                                }
                                                {
                                                      fundHandover.status == fundHandoverStatus.APPROVED &&
                                                      <LoadingButton
                                                            label="Transfer"
                                                            isLoading={apiAction.isLoading}
                                                            loadingIconSize={20}
                                                            disabled={apiAction.isLoading}
                                                            onClick={handleTransferFundHandover}
                                                            action="transferFundTransfer"
                                                      />
                                                }
                                          </>
                                          : null
                              }
                              <StyledIconButton label="Transaction History" onClick={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: true }))}>
                                    <HistoryIcon />
                              </StyledIconButton>
                        </Box>
                  </SessionBoxHeader>
                  <SessionBoxContent >
                        <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center', mt: 4, mb: 0, columnGap: 10, rowGap: 10 }}>
                              <ReadOnlyTextBox label={'Committee Name'} value={fundHandover.committee?.mm_committee_name} />
                              <ReadOnlyTextBox label={'Donor Name'} value={fundHandover.donor_name} />
                              <ReadOnlyTextBox label={'Fund Type'} value={fundHandover?.fund_type ? fundHandover?.fund_type : 'initial'} />
                              {
                                    fundHandover?.fund_type === 'initial' && (
                                          <>
                                                <ReadOnlyTextBox label={'No of Members'} value={fundHandover.member_count} />
                                                <ReadOnlyTextBox label={'Amount For Each Member'} value={fundHandover.amount_for_each_member} />

                                          </>

                                    )
                              }
                              <ReadOnlyTextBox label={'Total Funding Transfer Amount'} value={fundHandover.handover_amount} valueType={'number'} />

                              <ReadOnlyTextBox label={'Funding Transfer Date'} value={fundHandover.next_deposit_date} valueType={'date'} />
                              {fundHandover?.created_by &&
                                    <>
                                          <ReadOnlyTextBox label={'Created Date'} value={fundHandover.created_at} valueType={'date'} />
                                          <ReadOnlyTextBox label={'Created by'} value={fundHandover?.created_by} />
                                    </>
                              }
                              {
                                    fundHandover?.updated_by &&
                                    <>
                                          <ReadOnlyTextBox label={'Updated Date'} value={fundHandover.updated_at} valueType={'date'} />
                                          <ReadOnlyTextBox label={'Updated By'} value={fundHandover.updated_by} />
                                    </>
                              }
                              {
                                    fundHandover?.transfered_by &&
                                    <>
                                          <ReadOnlyTextBox label={'Transfered Date'} value={fundHandover.transfered_date} valueType={'date'} />
                                          <ReadOnlyTextBox label={'Transfered By'} value={fundHandover.transfered_by} />
                                    </>
                              }
                        </Box>
                  </SessionBoxContent>
            </SessionBox>
      )
};

const FundingHandoverStatusChip = ({ status }) => {
      let type = '';
      switch (status) {
            case 'draft': type = 'warning'; break;
            case 'submitted': type = 'info'; break;
            case 'approved': type = 'success'; break;
            case 'rejected': type = 'error'; break;
            case 'transferred': type = 'success'; break;
            default: type = 'info';
      }

      return <StatusChip type={type} text={`${status || ''}`.toUpperCase()} />
}

export default FundHandOverDetail;
