import React, {useState} from 'react';
import { LoadingButton, ReadOnlyTextBox, SessionBox, SessionBoxContent, ShadowBox, StatusChip, StyledIconButton,} from '../../components';
import HistoryIcon from '@mui/icons-material/History';
import RevenueTransactionList from './__revenueTransactionList';
import { useParams } from 'react-router-dom';
import { useRevenueTransfers } from '../../features';
import { Box, Typography } from '@mui/material';
import RelatedRevenueList from "./_relatedRevenueList";
import { useConfirmDialog } from '../../providers';

/**
 * 
 * @param {Boolean} isOpen true to open dialog false to close dialog
 * @param {Event} handleClose event
 * @returns DialogBox
 */
const RevenueTransfersDetail = () => {
      const { revenue_transfers_id } = useParams()
      const { 
            isLoading, isError,
            getRevenueTransfersDetails,
            completeRevenueTransfer
        } = useRevenueTransfers(); 

      const [revenueTransfer, setRevenueTransfer] = useState(null);
      const [refreshFlag, setRefreshFlag] = useState(false);

      const [transHistory, setTransHistory] = useState({ isOpen: false });
      const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();

      const onConfirmRevenueTransfer = () => {
            showConfirmDialog({
                  type: 'warning',
                  title: 'Confirm Revenue Transfer?',
                  description: `Are you sure you wanna confirm this revenue transfers?`,
                  handleConfirm: async () => {await completeRevenueTransfer(revenue_transfers_id); setRefreshFlag(!refreshFlag) }
            })
      }

      React.useEffect(() => {
            getRevenueTransfersDetails(revenue_transfers_id).then((data) => {
                  setRevenueTransfer(data)
            });
        }, [revenue_transfers_id, refreshFlag]);
    

      return (

            revenueTransfer &&
            <>
                  <SessionBox isLoading={isLoading} isError={isError} >
                        <ConfirmDialog />
                        <RevenueTransactionList 
                              revenue_transfers_id={revenue_transfers_id} 
                              isOpen={transHistory.isOpen}
                              handleClose={() => setTransHistory(prevState => ({ ...prevState, isOpen: false }))}
                         />
                        <SessionBoxContent >
                              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                          <Typography variant="h2">Revenue Transfer</Typography>
                                          <StatusChip type={revenueTransfer?.status == 'pending' ? 'warning' : 'success'} text={revenueTransfer.status} />
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: '10px' }}>
                                          {
                                                revenueTransfer.status == 'transferred' &&
                                                <StyledIconButton 
                                                    label="Transaction History" 
                                                    onClick={() => setTransHistory(prevState => ({ ...prevState, isOpen: true }))}
                                                >
                                                      <HistoryIcon />
                                                </StyledIconButton>
                                          }
                                          {
                                                revenueTransfer?.status == 'pending' && (
                                                      <LoadingButton
                                                            // isLoading={apiAction.isLoading}
                                                            label={'Confirm'}
                                                            onClick={onConfirmRevenueTransfer}
                                                            loadingIconSize={20}
                                                            action="confirmRevenueTransfer"
                                                      />
                                          )}
                                    </Box>
                              </Box>

                              <SessionBoxContent>
                                <ShadowBox title="">
                                    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center', mt: 4, mb: 0, columnGap: 30 }}>
                                          <ReadOnlyTextBox label={'Created Date & Time'} value={revenueTransfer.created_at} valueType={'date'}/>
                                          <ReadOnlyTextBox label={'Amount'} value={revenueTransfer.total_amount} valueType={'number'} />
                                          <ReadOnlyTextBox label={'Connected Office'} value={revenueTransfer.office_en_name} />
                                          <ReadOnlyTextBox label={'Created By'} value={revenueTransfer.created_by} />
                                    </Box>
                                </ShadowBox>

                                <ShadowBox title="Revenue Transfer List">
                                    <RelatedRevenueList revenue_transfers_id={revenue_transfers_id} />
                                </ShadowBox>
                            </SessionBoxContent>
                        </SessionBoxContent>
                  </SessionBox>
            </>
      )
};
export default RevenueTransfersDetail;
