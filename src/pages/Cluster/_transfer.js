import React, { useEffect } from 'react';
import { Box, Button, Dialog, DialogContent, TextField, } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Dropdown, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton } from '../../components';
import { useMetaData, useTownship } from '../../features';
import { useForm } from 'react-hook-form';
import { useNoti } from '../../providers';

const TransferDialog = (props) => {
  
      const { showNoti } = useNoti();
      // const { clusters, fetchClusterList} = useCluster();
      const { clusters, refreshMetaData } = useMetaData();
      const { changeCluster, dialogStates } = useTownship();
      const filterClusters = clusters.filter((val) => val._id !== props.selected.cluster_id);

      const {
            register,
            handleSubmit,
            setValue,
            setError,
            formState: { errors }
        } = useForm();

      const handleClusterSelected = (cluster_name) => {
            const cluster = filterClusters.filter(val => val.name == cluster_name)[0] ?? null;
            setValue('cluster_id', cluster ? cluster._id : null, { shouldValidate: false });
        }

      const onSubmit = (data) => {
            const submitData = {
                  oldClusterId: props.selected.cluster_id,
                  townshipId: props.selected._id,
                  clusterId: data.cluster_id
            }

            changeCluster(submitData).then(() => {
                showNoti('Change cluster success!', 'success');
                props.onClose();
                props.onChangeSuccess();
            }).catch(err => {
                if (err.data) {
                    Object.entries(err.data).forEach(([fieldName, message]) => {
                        setError(fieldName, { type: 'custom', message });
                    })
                }
            });
        }

      useEffect(() => {
            props.open && refreshMetaData(["clusters"]);
      }, [props.open]);

      return (
            <Dialog fullWidth open={props.open} scroll='body' maxWidth='md' sx={{ '& .MuiDialog-paper': { width: '50%', height: 'auto' } }}>
                  <StyledDialogHeader title="Select Cluster to Transfer">
                        <StyledIconButton label="Close" onClick={props.onClose}>
                              <CloseIcon />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Box
                              sx={{ width: { sm: 250, md: 500, lg: 600 } }}
                              component="form"
                              noValidate
                              autoComplete="off"
                        >
                              <Dropdown
                                dataSource={filterClusters.map(clu => clu.name)}
                                placeholder="Select cluster name"
                                selectedOption={handleClusterSelected}
                                errMsg={errors.cluster_id?.message}
                              />
                              {
                              /**
                               * Hidden 
                               */
                              }
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('cluster_id', {
                                    required: 'Cluster name is required'
                              })
                              }
                        />
                        </Box>
                  </DialogContent>
                  <StyledDialogAction>
                        <Button variant='outlined' onClick={props.onClose}>Close</Button>
                        <LoadingButton
                              isLoading={dialogStates.isLoading}
                              label="Transfer"
                              onClick={handleSubmit(onSubmit)}
                              loadingIconSize={20}
                        />
                  </StyledDialogAction>
            </Dialog>
      )
};
export default TransferDialog;

