import React from "react";
import { BasicTable, LoadingButton, SessionBox, SessionBoxContent, SessionBoxHeader, StyledIconButton } from "../../components";
import { useStaticPage, useUser } from "../../features";
import EditIcon from '@mui/icons-material/Edit';
import StaticPageAction from "./_actionDialog";
import { formatVal } from "../../utils/string";

const columns = [
    { id: 'name', label: 'Page Name', minWidth: 100 },
    { id: 'app', label: 'App Name', minWidth: 100 },
    { id: 'created_by', label: 'Created By', minWidth: 100 },
    { id: 'updated_by', label: 'Updated By', minWidth: 100 },
    { id: 'created_at', label: 'Created Date', minWidth: 100 },
    { id: 'updated_at', label: 'Updated Date', minWidth: 100 },
    { id: 'action', label: 'Action', minWidth: 100 },
];

const actionMode = Object.freeze({
    VIEW: 'view',
    EDIT: 'edit',
    CREATE: 'create'
});

const StaticPageList = () => {
    const { hasPermission } = useUser();
    const createData = (pages = []) => {
        return pages.map(page => ({
            ...page,
            created_at: formatVal(page.created_at, 'date'),
            updated_at: formatVal(page.updated_at, 'date'),
            action: (hasPermission('editStaticPage') &&
                <>
                    <StyledIconButton onClick={(e) => { e.stopPropagation(); handleOnEdit(page) }} label="Edit">
                        <EditIcon sx={{ paddig: '10px' }} />
                    </StyledIconButton>
                </>
            )
        }));
    }

    const {
        staticPages,
        rowsPerPage,
        currentPage,
        totalRows,
        isError,
        isLoading,
        errorMessage,
        fetchStaticPageList,
        changeCurrentPage,
        changeRowsPerPage
    } = useStaticPage();

    const [actionDialog, setActionDialog] = React.useState({ isOpen: false, pageInfo: null, mode: null });

    const openActionDialog = (pageInfo = null, mode) => {
        setActionDialog(prevState => ({ ...prevState, isOpen: true, pageInfo, mode }));
    }

    const closeActionDialog = () => {
        setActionDialog(prevState => ({ ...prevState, isOpen: false, pageInfo: null, mode: null }));
    }

    const handleOnRowClick = (data) => {
        setActionDialog(prevState => ({ ...prevState, isOpen: true, pageInfo: data, mode: actionMode.VIEW }));
    }

    const handleOnEdit = (data) => {
        setActionDialog(prevState => ({ ...prevState, isOpen: true, pageInfo: data, mode: actionMode.EDIT }))
    }

    React.useEffect(() => {
        fetchStaticPageList();
    }, [currentPage, rowsPerPage]);

    return (
        hasPermission('viewStaticPage') &&
        <SessionBox>
            <StaticPageAction
                isOpen={actionDialog.isOpen}
                pageInfo={actionDialog.pageInfo}
                handleClose={closeActionDialog}
                mode={actionDialog.mode}
            />

            <SessionBoxHeader>
                <div></div>
                <LoadingButton
                    isLoading={false}
                    label="Create"
                    onClick={() => openActionDialog(null, actionMode.CREATE)}
                    loadingIconSize={20}
                    action="createStaticPage"
                />
            </SessionBoxHeader>

            <SessionBoxContent>
                <BasicTable
                    isError={isError}
                    isLoading={isLoading}
                    errorMsg={errorMessage}
                    onError={() => { }}
                    columnsConfig={columns}
                    rowData={createData(staticPages)}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    totalRow={totalRows}
                    handleChangePage={changeCurrentPage}
                    handleChangeRowsPerPage={changeRowsPerPage}
                    handleOnRowClick={handleOnRowClick}
                />
            </SessionBoxContent>
        </SessionBox>
    )
}

export default StaticPageList;