import React from "react";
import { useCluster, useUser } from "../../features";
import { SessionBox, SessionBoxContent,
         SessionBoxHeader,
         BasicTable, 
         LoadingButton,
         SearchBox
} from "../../components";
import { Box } from '@mui/system';
import { useNavigate } from 'react-router-dom';
import CreateClusterDialog from "./_create";

const columns = [
    { id: 'name', label: 'Cluster Name', minWidth: 100 },
    { id: 'linked_townships', label: 'Linked Township', minWidth: 100 }
];

const ClusterListView = () => {
    const navigate = useNavigate();
    const { hasPermission } = useUser();
    const [isCreateOpen, setIsCreateOpen] = React.useState(false);
    const {
        clusters,
        currentPage,
        rowsPerPage,
        totalRows,
        isError,
        isLoading,
        errorMessage,
        apiAction,
        searchTerm,

        fetchClusterList,
        changeCurrentPage,
        changeRowsPerPage,
        changeSearchTerm
    } = useCluster();

    const createData = (clusters=[]) => {
        return clusters.map(cluster => {
            return { 
                ...cluster,
            }
        })
    }

    const handleOnRowClick = (data) => {
        if(!hasPermission('viewClusterDetail')) return;
            
        navigate(data._id, { state: { name: data.name } })
    }

    React.useEffect(() => {
        fetchClusterList();
    }, [currentPage, rowsPerPage, searchTerm]);

    return (
        hasPermission('viewClusterList') && 
        <SessionBox>
            <CreateClusterDialog isOpen={isCreateOpen} handleClose={() => setIsCreateOpen(false)}/>

            <SessionBoxHeader>
                <Box sx={{ width: "100%", display: "flex", alignItems: 'center', justifyContent: 'space-between' }}>
                    <SearchBox
                        placeholder='Search by name'
                        changedSearchTerm={changeSearchTerm}
                        sx={{ width: 300 }} 
                    />
                    <LoadingButton
                        isLoading={apiAction.isLoading}
                        label="Create"
                        onClick={() => setIsCreateOpen(true)}
                        loadingIconSize={20}
                        action="createCluster"
                    />
                </Box>
            </SessionBoxHeader>

            <SessionBoxContent>
                <BasicTable
                    isError={isError}
                    isLoading={isLoading}
                    errorMsg={errorMessage}
                    onError={() => {}}
                    columnsConfig={columns}
                    rowData={createData(clusters)}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    totalRow={totalRows}
                    handleChangePage={changeCurrentPage}
                    handleChangeRowsPerPage={changeRowsPerPage}
                    handleOnRowClick={handleOnRowClick} />
            </SessionBoxContent>

        </SessionBox>
    )
}

export default ClusterListView;