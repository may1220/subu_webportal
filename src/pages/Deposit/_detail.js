import React, { useState } from 'react';
import { Box, Button, Divider, Grid, Typography } from '@mui/material';
import { LoadingButton, ReadOnlyTextBox, SessionBox, SessionBoxContent, StatusChip, StyledIconButton } from '../../components';
import PrintIcon from '@mui/icons-material/Print';
import HistoryIcon from '@mui/icons-material/History';
import { useConfirmDialog } from '../../providers';
import { useCommittee, useDeposit, useMetaData } from '../../features';
import { useParams } from 'react-router-dom';
import LocationIndicator from '../../components/Box/LocationIndicator';
import DepositPrintPreview from './_printPreview';
import DepositTransactionList from './__depositTransactionList';
import DepositDetailPrintPreview from "./_depositDetailPrintPreview";
import { formatVal } from '../../utils/string';

/**
 * 
 * @param {Boolean} isOpen true to open dialog false to close dialog
 * @param {Event} handleClose event
 * @returns DialogBox
 */
const DepositDetailDialog = () => {
      const { getCommitteeActiveMemberCount } = useCommittee();
      const { deposit_id } = useParams()
      const { refreshMetaData } = useMetaData();
      const { fetchDepositDetailById, completeDeposit, apiAction } = useDeposit(); // Complete Deposit feature

      const [data, setData] = React.useState({});
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      const [isPrintOpen, setIsPrintOpen] = useState(false);
      const [transHistory, setTransHistory] = useState({ isOpen: false });
      const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
      const [subscripted_member_count, setMemberCount] = React.useState(0);
      const [printDialog, setPrintDialog] = useState({ isOpen: false, data: null });

      const openPrintDialog = (data) => {
            setPrintDialog(() => ({ isOpen: true, data: { ...data, active_member_count: subscripted_member_count } }));
      }
      const closePrintDialog = () => {
            setPrintDialog(() => ({ isOpen: false }));
      }

      const onCompleteDeposit = () => {
            showConfirmDialog({
                  type: 'warning',
                  title: 'Complete deposit contract?',
                  description: `Are you sure you wanna complete deposit contract of ${data?.committee?.mm_committee_name ?? ''} committee`,
                  handleConfirm: () => completeDeposit(data._id).then(() => {
                        setRefreshFlag(!refreshFlag)
                  })
            })
      }

      React.useEffect(() => {
            refreshMetaData(['donor']);
            fetchDepositDetailById(deposit_id).then((depositData) => {
                  setData(depositData);
                  getCommitteeActiveMemberCount(depositData?.committee?._id).then(count => {
                        setMemberCount(count?.active_member_count);
                  });
            });
      }, [deposit_id, refreshFlag])

      return (
            <>

                  <DepositTransactionList isOpen={transHistory.isOpen} deposit_id={deposit_id} handleClose={() => setTransHistory(prevState => ({ ...prevState, isOpen: false }))} />
                  <DepositDetailPrintPreview isOpen={printDialog.isOpen} data={printDialog.data} handleClose={closePrintDialog} />
                  <SessionBox>
                        <ConfirmDialog />
                        <DepositTransactionList deposit_id={deposit_id} isOpen={transHistory.isOpen} handleClose={() => setTransHistory(prevState => ({ ...prevState, isOpen: false }))} />
                        {
                              data?.status == 'draft' &&
                              <DepositPrintPreview isOpen={isPrintOpen} deposit={data} handleClose={() => setIsPrintOpen(false)} />
                        }
                        <SessionBoxContent >
                              <Box sx={{ width: '100%' }}>
                                    <StatusChip type={data?.status == 'draft' ? 'warning' : 'success'} text={data?.status} />
                              </Box>
                              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Box>
                                          <LocationIndicator
                                                typoVariant={'body2'}
                                                regionName={data?.mm_region_name}
                                                townshipName={data?.mm_township_name}
                                                villageTractName={data?.mm_village_track_name}
                                                committeeName={data?.committee?.mm_committee_name}
                                          />
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: '10px' }}>
                                          {
                                                data?.status == 'completed' &&
                                                <StyledIconButton label="Transaction History" onClick={() => setTransHistory(prevState => ({ ...prevState, isOpen: true }))}>
                                                      <HistoryIcon />
                                                </StyledIconButton>
                                          }
                                          {
                                                data?.status == 'draft' && (
                                                      <LoadingButton
                                                            isLoading={apiAction.isLoading}
                                                            label={'Complete'}
                                                            onClick={onCompleteDeposit}
                                                            loadingIconSize={20}
                                                            action="completeDeposit"
                                                      />
                                                )}
                                          <Button variant="contained" color="primary" onClick={() => openPrintDialog(data)}
                                                sx={{ display: "flex", gap: 2, }}
                                          >
                                                <PrintIcon sx={{ color: '#fff', fontSize: "14px" }} />
                                                <Typography variant="h6" mb={1} fontSize="10px" color="#fff">PRINT</Typography>
                                          </Button>
                                    </Box>
                              </Box>
                              <Grid container direction='row'>
                                    <Grid item xs={6} md={6} sm={12}>
                                          <CommitteeInfoText label={'Committee Code'} value={data?.committee?.code} />
                                          <CommitteeInfoText label={'Committee Name'} value={data?.committee?.mm_committee_name} />
                                          <CommitteeInfoText label={'Contact Number'} value={data?.committee?.username} />
                                    </Grid>
                                    <Grid item xs={9} md={2}></Grid>
                                    <Grid item xs={3} md={4} sm={12}>
                                          <Box sx={{ border: 1, px: 4, borderRadius: '6px' }}>
                                                <CommitteeInfoText label={'Service Hub'} value={data?.mm_office_name} />
                                                <CommitteeInfoText label={'Currency'} value={'MMK'} />
                                          </Box>
                                    </Grid>
                              </Grid>
                              <Grid sx={{ width: '100%', border: 1, borderRadius: '6px', px: 4 }}>
                                    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'center', my: 4, columnGap: 2, px: 4 }}>

                                          <ReadOnlyTextBox label={'Deposit Date & Time'} value={data?.deposit_date} valueType={'date'} style={{ py: 4 }} />
                                          <ReadOnlyTextBox label={'Cash Collection Date'} value={data?.cash_collection_date} valueType={'date'} style={{ py: 4 }} />
                                          <ReadOnlyTextBox label={'Next Deposit Date'} value={data?.next_deposit_date} valueType={'date'} style={{ py: 4 }} />

                                          <ReadOnlyTextBox label={'Active Members'} value={ subscripted_member_count ?? 0 } style={{ py: 4 }} />
                                          <ReadOnlyTextBox label={'Subscription Amount For Each'} value={data?.subscription_per_member} style={{ py: 4 }} />
                                          <ReadOnlyTextBox label={'Received Method'} value={data?.received_method} style={{ py: 4 }} />

                                          {
                                                data?.received_method && ['Bank', 'Cheque'].includes(data.received_method) && (
                                                      <>
                                                            <ReadOnlyTextBox label={'Reference No'} value={data?.ref_no} style={{ py: 4 }} />
                                                            <ReadOnlyTextBox label={'Transaction ID'} value={data?.transaction_no} style={{ py: 4 }} />
                                                            <ReadOnlyTextBox label={'Bank Name'} value={data?.bank_name} style={{ py: 4 }} />
                                                      </>
                                                )
                                          }

                                    </Box>
                              </Grid>
                              <Box sx={{ width: '100%' }}>
                                    <LabeledText label={'Member Subscription Fee'} value={data?.amount?.toLocaleString()} />
                                    {
                                          data?.cash_details && data?.cash_details.map((item) => {
                                                return (
                                                      <LabeledText key={item.donor_id} label={'Deposit Cash Amount' + `( ${item.donor_name} )`} value={item?.amount?.toLocaleString()} />
                                                )
                                          })
                                    }

                                    <TotalAmountLabeledText label={'Total Amount'} value={(data?.amount + data?.cash_amount).toLocaleString()} />
                              </Box>
                        </SessionBoxContent>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', p: 6, mx: 6 }}>
                              <Box>
                                    <Typography variant='h6'>{`created by ${data?.created_by} at ${formatVal(data?.created_at, 'date')}`}</Typography>
                              </Box>
                              {
                                    data?.updated_by && data?.updated_by !== '' && (
                                          <Box>
                                                <Typography variant='h6'>{`updated by ${data?.updated_by} at ${formatVal(data?.updated_at, 'date')}`}</Typography>
                                          </Box>
                                    )
                              }
                        </Box>
                  </SessionBox>
            </>
      )
};
export default DepositDetailDialog;

const CommitteeInfoText = ({ label, value }) => {
      return (
            <Grid container direction="row">
                  <Grid item xs={5} md={5} sm={5}>
                        <Typography sx={{ pr: 2 }}>{`${label}:`}</Typography>
                  </Grid>
                  <Grid item xs={7} md={7} sm={7}>
                        <Typography>{value}</Typography>
                  </Grid>
            </Grid>
      );
}

const LabeledText = ({ label, value, children }) => {
      return (
            <Grid container direaction="row" sx={{ mt: 2, px: 2 }}>
                  <Grid item xs={6} md={6} sm={6}>
                        <Typography variant='caption'>{label}</Typography>
                        {children ? children : null}
                  </Grid>
                  <Grid item xs={6} md={6} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Typography variant='body1'>{`${value} MMK`}</Typography>
                  </Grid>
            </Grid>
      );
}

const TotalAmountLabeledText = ({ label, value }) => {

      return (
            <Grid>
                  <Divider sx={{ pt: 4, borderColor: 'rgba(0, 0, 0, 0.5)', mx: 2 }} />
                  <Grid container direaction="row" sx={{ mt: 4, px: 2 }}>
                        <Grid item xs={6} md={6} sm={6}>
                              <Typography variant='h5'>{label}</Typography>
                        </Grid>
                        <Grid item xs={6} md={6} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                              <Typography variant='h5' sx={{ m: 0 }}>{`${value} MMK`}</Typography>
                        </Grid>
                  </Grid>
            </Grid>
      )
}