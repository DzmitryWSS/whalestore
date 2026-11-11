import { Avatar } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AvatarImage } from "@radix-ui/react-avatar";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

const AdminBox = () => {
    const navigate = useRouter()

    const handleLogout = () => {
        Cookies.remove('a-token')
        navigate.push('/')
    }
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div role="button">
                    <Avatar>
                        <AvatarImage src={`https://github.com/shadcn.png`} />
                    </Avatar>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-80"
                align="start"
                alignOffset={11}
                forceMount
            >
                <div className="flex flex-col space-y-4 p-2">
                    {/* <p>istom-shop@gmail.com</p> */}

                    <div className="flex items-center gap-x-2">
                        <div className="bg-secondary rounded-full p-1">
                            <Avatar>
                                <AvatarImage src={`https://github.com/shadcn.png`} />
                            </Avatar>
                        </div>


                        <div className="space-y-1">
                            <p className="text-sm line-clamp-1">Админ</p>
                        </div>
                    </div>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                        asChild
                        className="w-full cursor-pointer text-muted-foreground"
                        onClick={handleLogout}
                    >
                        <div
                            role="button"
                        >
                            Выйти
                        </div>
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default AdminBox;