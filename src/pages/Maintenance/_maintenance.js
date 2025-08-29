import { Box, FormControlLabel, Switch, Typography } from '@mui/material'
import React from 'react'
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { LoadingButton, SessionBox, SessionBoxContent, SessionBoxHeader } from '../../components'
// import { useUser } from '../../features';
import { Controller, useForm } from 'react-hook-form';
import { useConfirmDialog } from '../../providers';
import { useMaintenance } from '../../features';

const validationSchema = yup.object().shape({
    maintenance_mode : yup.boolean().required("Please select maintenance mode")
})

const MaintenancePage = () => {
    const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
    const { mode, maintenanceModeOff, maintenanceModeOn, getMaintenanceStatus } = useMaintenance();
    const [showMode, setShowMode] = React.useState(false);

    React.useEffect(() => {
        getMaintenanceStatus();
    },[mode]);

    const dataSchema = {
        maintenance_mode : mode ?? false
    }

    const { control, handleSubmit } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: dataSchema,
        values: dataSchema,
    });                                                         
 
    const onSubmit = (data) => {
        if(data.maintenance_mode)
        {
            maintenanceModeOn()
        }
        else{
            maintenanceModeOff()
        }
    }

    const handleOnChange = (e, onChange) => {
        let  check = e.target.checked;
         onChange(check);
         setShowMode(check);
    }

    const handleOpenConfirmDialog = () => {
        showConfirmDialog({
            type: 'warning',
            title: `Maintenance Mode ${showMode ? 'On' : 'Off'}?`,
            description: `Are you sure you wanna turn ${showMode ? 'on' : 'off'} maintenance mode`,
            handleConfirm: handleSubmit(onSubmit)
      })
    }

  return (
    // hasPermission('viewMaintenance') &&
    <SessionBox>
          <SessionBoxHeader>
                <Typography variant='h6'>Maintenance</Typography>
          </SessionBoxHeader>
          <SessionBoxContent>
            <Box sx={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                <Controller
                    name={'maintenance_mode'}
                    control={control}
                    render={({ field: { onChange, value } }) => (
                        <FormControlLabel
                        control={
                            <Switch
                                checked={value || false}
                                onChange={(e) => handleOnChange(e, onChange)}
                            />
                        }
                        label={'Maintenance Mode (On / Off)'}
                        />
                    )}
                />
                <ConfirmDialog/>
                <LoadingButton
                        isLoading={false}
                        label="Confirm"
                        onClick={handleOpenConfirmDialog}
                        loadingIconSize={20}
                />
            </Box>
          </SessionBoxContent>
    </SessionBox>
  )
}

export default MaintenancePage