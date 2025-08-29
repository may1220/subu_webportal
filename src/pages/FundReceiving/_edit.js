import { Button, Dialog, DialogContent } from "@mui/material";
import React from "react";
import { Box } from "@mui/system";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from "../../components";
import { Close } from "@mui/icons-material";
import { useFundReceiving } from "../../features";
import { useForm } from "react-hook-form";

const validationSchema = yup.object().shape({
      funding_received_amount: yup.string().required("Funding Receiving Amount is required")
});

const EditFundReceiving = (props) => {
      const { apiAction, updateFundReceiving } = useFundReceiving();

      const {
            register,
            handleSubmit,
            formState: { errors, isDirty }
      } = useForm({
            resolver: yupResolver(validationSchema),
            defaultValues: {
                  funding_received_amount: props.data?.funding_received_amount || ''
            },
            values: { funding_received_amount: props.data?.funding_received_amount }
      });

      const onSubmit = (data) => {
            updateFundReceiving(props.data._id, data)
                  .then(() => {
                        props.handleClose();
                  })
                  .catch(() => {})
      }

      return (
            <Dialog open={props.isOpen || false} maxWidth="sm" fullWidth>
                  <StyledDialogHeader title="Edit Funding Receiving">
                        <StyledIconButton onClick={props.handleClose}>
                              <Close/>
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }} component="form">
                              <TextBox
                                    label='Receiving Amount'
                                    errMsg={errors.funding_received_amount?.message}
                                    InputProps={{ ...register("funding_received_amount") }} />
                        </Box>
                  </DialogContent>
                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button variant="outlined" onClick={props.handleClose}>Close</Button>
                        <LoadingButton
                              isLoading={apiAction.isLoading}
                              label="Update"
                              onClick={handleSubmit(onSubmit)}
                              loadingIconSize={20}
                              disabled={!isDirty || apiAction.isLoading}
                        />
                  </StyledDialogAction>
            </Dialog>
      )
}

export default EditFundReceiving;